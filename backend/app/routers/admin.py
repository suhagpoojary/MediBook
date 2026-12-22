from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func
from sqlalchemy.exc import IntegrityError

from app.schemas.doctor import (
    AdminDoctorCreate,
    DoctorResponse,
    AdminDoctorUpdate,
    DoctorDetailsResponse,
)
from app.core.security import hash_password


from app.database import get_db
from app.models import User, Doctor, Appointment
from app.schemas.user import UserResponse
from app.core.dependencies import get_current_user

router = APIRouter(prefix="/admin", tags=["Admin"])


@router.post(
    "/doctors", response_model=DoctorResponse, status_code=status.HTTP_201_CREATED
)
async def create_doctor(
    doctor: AdminDoctorCreate,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    # Only admins can create doctor accounts
    if current_user.role != "admin":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN, detail="Admin access required"
        )

    # Check whether email already exists
    result = await db.execute(select(User).where(User.email == doctor.email))

    existing_user = result.scalar_one_or_none()

    if existing_user:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT, detail="Email already registered"
        )

    try:
        # Create doctor login account
        new_user = User(
            full_name=doctor.full_name,
            email=doctor.email,
            password_hash=hash_password(doctor.password),
            role="doctor",
        )

        db.add(new_user)

        # Generate user ID before creating doctor profile
        await db.flush()

        # Create professional profile
        new_doctor = Doctor(
            user_id=new_user.id,
            specialization=doctor.specialization,
            qualification=doctor.qualification,
            experience=doctor.experience,
            consultation_fee=doctor.consultation_fee,
            bio=doctor.bio,
        )

        db.add(new_doctor)

        await db.commit()
        await db.refresh(new_doctor)

        return new_doctor

    except IntegrityError:
        await db.rollback()

        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Could not create doctor. Email may already exist.",
        )


@router.get("/users", response_model=list[UserResponse])
async def get_all_users(
    db: AsyncSession = Depends(get_db), current_user: User = Depends(get_current_user)
):
    # Only admins can access this endpoint
    if current_user.role != "admin":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN, detail="Admin access required"
        )

    result = await db.execute(select(User))
    users = result.scalars().all()

    return users


@router.get("/doctors", response_model=list[DoctorDetailsResponse])
async def get_all_doctors(
    db: AsyncSession = Depends(get_db), current_user: User = Depends(get_current_user)
):
    # Only admins can access this endpoint
    if current_user.role != "admin":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN, detail="Admin access required"
        )

    result = await db.execute(
        select(
            Doctor.id,
            Doctor.user_id,
            User.full_name,
            Doctor.specialization,
            Doctor.qualification,
            Doctor.experience,
            Doctor.consultation_fee,
            Doctor.bio,
            Doctor.is_available,
        )
        .join(User, Doctor.user_id == User.id)
        .order_by(User.full_name)
    )

    doctors = result.mappings().all()

    return [dict(doctor) for doctor in doctors]


@router.get("/appointments")
async def get_all_appointments(
    db: AsyncSession = Depends(get_db), current_user: User = Depends(get_current_user)
):
    # Check admin permission
    if current_user.role != "admin":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN, detail="Admin access required"
        )

    result = await db.execute(
        select(Appointment).order_by(Appointment.created_at.desc())
    )

    appointments = result.scalars().all()

    return appointments


@router.get("/dashboard-stats")
async def get_dashboard_stats(
    db: AsyncSession = Depends(get_db), current_user: User = Depends(get_current_user)
):
    if current_user.role != "admin":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN, detail="Admin access required"
        )

    # Count patients
    patients_result = await db.execute(
        select(func.count(User.id)).where(User.role == "patient")
    )
    total_patients = patients_result.scalar_one()

    # Count doctors
    doctors_result = await db.execute(select(func.count(Doctor.id)))
    total_doctors = doctors_result.scalar_one()

    # Count all appointments
    appointments_result = await db.execute(select(func.count(Appointment.id)))
    total_appointments = appointments_result.scalar_one()

    # Count appointments by status
    status_result = await db.execute(
        select(Appointment.status, func.count(Appointment.id)).group_by(
            Appointment.status
        )
    )

    appointment_counts = dict(status_result.all())

    return {
        "total_patients": total_patients,
        "total_doctors": total_doctors,
        "total_appointments": total_appointments,
        "pending_appointments": appointment_counts.get("pending", 0),
        "approved_appointments": appointment_counts.get("approved", 0),
        "rejected_appointments": appointment_counts.get("rejected", 0),
        "cancelled_appointments": appointment_counts.get("cancelled", 0),
    }


@router.patch("/doctors/{doctor_id}", response_model=DoctorDetailsResponse)
async def update_doctor(
    doctor_id: int,
    doctor_data: AdminDoctorUpdate,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    # Only admins can update doctor profiles
    if current_user.role != "admin":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN, detail="Admin access required"
        )

    # Find doctor
    result = await db.execute(select(Doctor).where(Doctor.id == doctor_id))

    doctor = result.scalar_one_or_none()

    if not doctor:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail="Doctor not found"
        )

    # Find associated user
    user_result = await db.execute(select(User).where(User.id == doctor.user_id))

    user = user_result.scalar_one_or_none()

    if not user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Doctor user account not found",
        )

    # Get only fields supplied by admin
    update_data = doctor_data.model_dump(exclude_unset=True)

    if not update_data:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="No update information provided",
        )

    # Update doctor's name in Users table
    if "full_name" in update_data:
        if update_data["full_name"] is not None:
            user.full_name = update_data["full_name"]

    # Update professional details in Doctors table
    for field in [
        "specialization",
        "qualification",
        "experience",
        "consultation_fee",
        "is_available",
    ]:
        if field in update_data and update_data[field] is not None:
            setattr(doctor, field, update_data[field])

    # Bio can also be set to None
    if "bio" in update_data:
        doctor.bio = update_data["bio"]

    await db.commit()

    await db.refresh(doctor)
    await db.refresh(user)

    return {
        "id": doctor.id,
        "user_id": doctor.user_id,
        "full_name": user.full_name,
        "specialization": doctor.specialization,
        "qualification": doctor.qualification,
        "experience": doctor.experience,
        "consultation_fee": doctor.consultation_fee,
        "bio": doctor.bio,
        "is_available": doctor.is_available,
    }
