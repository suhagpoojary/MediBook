from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from sqlalchemy import select, func, and_

from app.database import get_db
from app.models import Doctor, User
from app.schemas.doctor import (
    DoctorCreate,
    DoctorResponse,
    DoctorDetailsResponse,
)
from app.core.dependencies import get_current_user

router = APIRouter(prefix="/doctors", tags=["Doctors"])


@router.post("/", response_model=DoctorResponse, status_code=status.HTTP_201_CREATED)
async def create_doctor_profile(
    doctor: DoctorCreate,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    if current_user.role != "doctor":
        raise HTTPException(
            status_code=403, detail="Only doctors can create doctor profiles"
        )

    result = await db.execute(select(Doctor).where(Doctor.user_id == current_user.id))

    existing_doctor = result.scalar_one_or_none()

    if existing_doctor:
        raise HTTPException(status_code=400, detail="Doctor profile already exists")

    new_doctor = Doctor(
        user_id=current_user.id,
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


@router.get("/", response_model=list[DoctorDetailsResponse])
async def get_all_doctors(db: AsyncSession = Depends(get_db)):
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
        .where(Doctor.is_available == True)
    )

    doctors = result.mappings().all()

    return [dict(doctor) for doctor in doctors]


@router.get("/search", response_model=list[DoctorDetailsResponse])
async def search_doctors(
    specialization: str | None = None,
    name: str | None = None,
    min_experience: int | None = None,
    max_fee: float | None = None,
    db: AsyncSession = Depends(get_db),
):
    query = (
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
        .where(Doctor.is_available == True)
    )

    if specialization:
        query = query.where(Doctor.specialization.ilike(f"%{specialization}%"))

    if name:
        query = query.where(User.full_name.ilike(f"%{name}%"))

    if min_experience is not None:
        query = query.where(Doctor.experience >= min_experience)

    if max_fee is not None:
        query = query.where(Doctor.consultation_fee <= max_fee)

    query = query.order_by(
        func.lower(Doctor.specialization), func.lower(User.full_name)
    )

    result = await db.execute(query)

    doctors = result.mappings().all()

    return [dict(doctor) for doctor in doctors]


@router.get("/specializations", response_model=list[str])
async def get_specializations(db: AsyncSession = Depends(get_db)):
    result = await db.execute(
        select(Doctor.specialization)
        .where(Doctor.is_available == True)
        .distinct()
        .order_by(Doctor.specialization)
    )

    return result.scalars().all()


@router.get("/me", response_model=DoctorResponse)
async def get_my_doctor_profile(
    db: AsyncSession = Depends(get_db), current_user: User = Depends(get_current_user)
):
    if current_user.role != "doctor":
        raise HTTPException(
            status_code=403, detail="Only doctors can access this profile"
        )

    result = await db.execute(select(Doctor).where(Doctor.user_id == current_user.id))

    doctor = result.scalar_one_or_none()

    if not doctor:
        raise HTTPException(status_code=404, detail="Doctor profile not found")

    return doctor


@router.get("/{doctor_id}", response_model=DoctorDetailsResponse)
async def get_doctor_details(doctor_id: int, db: AsyncSession = Depends(get_db)):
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
        .where(Doctor.id == doctor_id)
    )

    doctor = result.mappings().one_or_none()

    if not doctor:
        raise HTTPException(status_code=404, detail="Doctor not found")

    return doctor

