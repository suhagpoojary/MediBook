from fastapi import APIRouter, Depends, HTTPException, Body
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, update
from datetime import date

from app.database import get_db
from app.models import User, Doctor, Appointment, DoctorAvailability
from app.schemas.appointments import (
    AvailabilityCreate,
    AvailabilityResponse,
    AppointmentCreate,
    AppointmentResponse,
)
from app.core.dependencies import get_current_user


router = APIRouter(prefix="/appointments", tags=["Appointments"])


# =====================================================
# 1. CREATE DOCTOR AVAILABILITY
# =====================================================


@router.post("/availability", response_model=AvailabilityResponse)
async def create_availability(
    availability: AvailabilityCreate,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):

    if current_user.role != "doctor":
        raise HTTPException(
            status_code=403, detail="Only doctors can create availability"
        )

    if availability.available_date < date.today():
        raise HTTPException(
            status_code=400, detail="Availability date cannot be in the past"
        )

    if availability.start_time >= availability.end_time:
        raise HTTPException(status_code=400, detail="End time must be after start time")

    result = await db.execute(select(Doctor).where(Doctor.user_id == current_user.id))

    doctor = result.scalar_one_or_none()

    if not doctor:
        raise HTTPException(status_code=404, detail="Doctor profile not found")

    new_availability = DoctorAvailability(
        doctor_id=doctor.id,
        available_date=availability.available_date,
        start_time=availability.start_time,
        end_time=availability.end_time,
        is_booked=False,
    )

    db.add(new_availability)

    await db.commit()
    await db.refresh(new_availability)

    return new_availability


# =====================================================
# 2. BOOK APPOINTMENT
# =====================================================


@router.post("/", response_model=AppointmentResponse)
async def book_appointment(
    appointment: AppointmentCreate,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):

    if current_user.role != "patient":
        raise HTTPException(
            status_code=403, detail="Only patients can book appointments"
        )

    if appointment.appointment_date < date.today():
        raise HTTPException(
            status_code=400, detail="Appointment date cannot be in the past"
        )

    # Check whether doctor exists and is available

    doctor_result = await db.execute(
        select(Doctor).where(
            Doctor.id == appointment.doctor_id, Doctor.is_available == True
        )
    )

    doctor = doctor_result.scalar_one_or_none()

    if not doctor:
        raise HTTPException(status_code=404, detail="Doctor not found or unavailable")

    # Find requested availability slot

    slot_result = await db.execute(
        select(DoctorAvailability).where(
            DoctorAvailability.doctor_id == appointment.doctor_id,
            DoctorAvailability.available_date == appointment.appointment_date,
            DoctorAvailability.start_time == appointment.appointment_time,
            DoctorAvailability.is_booked == False,
        )
    )

    slot = slot_result.scalar_one_or_none()

    if not slot:
        raise HTTPException(
            status_code=409, detail="This appointment slot is unavailable"
        )

    # Atomically reserve the slot

    result = await db.execute(
        update(DoctorAvailability)
        .where(DoctorAvailability.id == slot.id, DoctorAvailability.is_booked == False)
        .values(is_booked=True)
    )

    if result.rowcount != 1:
        await db.rollback()

        raise HTTPException(
            status_code=409, detail="This appointment slot has already been booked"
        )

    # Create appointment

    new_appointment = Appointment(
        patient_id=current_user.id,
        doctor_id=appointment.doctor_id,
        appointment_date=appointment.appointment_date,
        appointment_time=appointment.appointment_time,
        reason=appointment.reason,
        status="pending",
    )

    db.add(new_appointment)

    await db.commit()
    await db.refresh(new_appointment)

    return new_appointment


# =====================================================
# 3. GET PATIENT APPOINTMENTS
# =====================================================


@router.get("/my-appointments", response_model=list[AppointmentResponse])
async def get_my_appointments(
    db: AsyncSession = Depends(get_db), current_user: User = Depends(get_current_user)
):

    result = await db.execute(
        select(Appointment, User.full_name, Doctor.specialization)
        .join(Doctor, Appointment.doctor_id == Doctor.id)
        .join(User, Doctor.user_id == User.id)
        .where(Appointment.patient_id == current_user.id)
        .order_by(Appointment.created_at.desc())
    )

    rows = result.all()

    return [
        {
            **AppointmentResponse.model_validate(appointment).model_dump(),
            "doctor_name": doctor_name,
            "specialization": specialization,
        }
        for appointment, doctor_name, specialization in rows
    ]

# =====================================================
# 4. CANCEL APPOINTMENT
# =====================================================


@router.patch("/{appointment_id}/cancel", response_model=AppointmentResponse)
async def cancel_appointment(
    appointment_id: int,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):

    if current_user.role != "patient":
        raise HTTPException(
            status_code=403, detail="Only patients can cancel appointments"
        )

    result = await db.execute(
        select(Appointment).where(
            Appointment.id == appointment_id, Appointment.patient_id == current_user.id
        )
    )

    appointment = result.scalar_one_or_none()

    if not appointment:
        raise HTTPException(status_code=404, detail="Appointment not found")

    if appointment.status not in ["pending", "approved"]:
        raise HTTPException(
            status_code=400,
            detail="Only pending or approved appointments can be cancelled",
        )

    appointment.status = "cancelled"

    # Check whether another active appointment exists

    other_appointment_result = await db.execute(
        select(Appointment.id).where(
            Appointment.doctor_id == appointment.doctor_id,
            Appointment.appointment_date == appointment.appointment_date,
            Appointment.appointment_time == appointment.appointment_time,
            Appointment.status.in_(["pending", "approved"]),
            Appointment.id != appointment.id,
        )
    )

    other_appointment = other_appointment_result.scalar_one_or_none()

    # Release slot only if no other active appointment exists

    if other_appointment is None:
        slot_result = await db.execute(
            select(DoctorAvailability).where(
                DoctorAvailability.doctor_id == appointment.doctor_id,
                DoctorAvailability.available_date == appointment.appointment_date,
                DoctorAvailability.start_time == appointment.appointment_time,
            )
        )

        slot = slot_result.scalar_one_or_none()

        if slot:
            slot.is_booked = False

    await db.commit()
    await db.refresh(appointment)

    return appointment


# =====================================================
# 5. GET DOCTOR APPOINTMENTS
# =====================================================


@router.get("/doctor-appointments", response_model=list[AppointmentResponse])
async def get_doctor_appointments(
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    doctor_result = await db.execute(
        select(Doctor).where(Doctor.user_id == current_user.id)
    )

    doctor = doctor_result.scalar_one_or_none()

    if not doctor:
        raise HTTPException(
            status_code=404,
            detail="Doctor profile not found"
        )

    result = await db.execute(
        select(
            Appointment,
            User.full_name
        )
        .join(
            User,
            Appointment.patient_id == User.id
        )
        .where(
            Appointment.doctor_id == doctor.id
        )
        .order_by(Appointment.appointment_date.asc())
    )

    rows = result.all()

    return [
        {
            **AppointmentResponse.model_validate(appointment).model_dump(),
            "patient_name": patient_name
        }
        for appointment, patient_name in rows
    ]


# =====================================================
# 6. APPROVE OR REJECT APPOINTMENT
# =====================================================


@router.patch("/{appointment_id}/status", response_model=AppointmentResponse)
async def update_appointment_status(
    appointment_id: int,
    new_status: str = Body(...,embed=True),
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):

    if current_user.role != "doctor":
        raise HTTPException(
            status_code=403, detail="Only doctors can update appointment status"
        )

    if new_status not in ["approved", "rejected"]:
        raise HTTPException(
            status_code=400, detail="Status must be approved or rejected"
        )

    doctor_result = await db.execute(
        select(Doctor).where(Doctor.user_id == current_user.id)
    )

    doctor = doctor_result.scalar_one_or_none()

    if not doctor:
        raise HTTPException(status_code=404, detail="Doctor profile not found")

    result = await db.execute(
        select(Appointment).where(
            Appointment.id == appointment_id, Appointment.doctor_id == doctor.id
        )
    )

    appointment = result.scalar_one_or_none()

    if not appointment:
        raise HTTPException(status_code=404, detail="Appointment not found")

    if appointment.status != "pending":
        raise HTTPException(
            status_code=400, detail="Only pending appointments can be updated"
        )

    appointment.status = new_status

    # Release slot when appointment is rejected

    if new_status == "rejected":
        other_appointment_result = await db.execute(
            select(Appointment.id).where(
                Appointment.doctor_id == appointment.doctor_id,
                Appointment.appointment_date == appointment.appointment_date,
                Appointment.appointment_time == appointment.appointment_time,
                Appointment.status.in_(["pending", "approved"]),
                Appointment.id != appointment.id,
            )
        )

        other_appointment = other_appointment_result.scalar_one_or_none()

        if other_appointment is None:
            slot_result = await db.execute(
                select(DoctorAvailability).where(
                    DoctorAvailability.doctor_id == appointment.doctor_id,
                    DoctorAvailability.available_date == appointment.appointment_date,
                    DoctorAvailability.start_time == appointment.appointment_time,
                )
            )

            slot = slot_result.scalar_one_or_none()

            if slot:
                slot.is_booked = False

    await db.commit()
    await db.refresh(appointment)

    return appointment


# =====================================================
# 7. GET AVAILABLE SLOTS FOR A DOCTOR
# =====================================================


@router.get("/availability/{doctor_id}", response_model=list[AvailabilityResponse])
async def get_doctor_availability(doctor_id: int, db: AsyncSession = Depends(get_db)):

    result = await db.execute(select(Doctor).where(Doctor.id == doctor_id))

    doctor = result.scalar_one_or_none()

    if not doctor or not doctor.is_available:
        raise HTTPException(status_code=404, detail="Doctor not found or unavailable")

    result = await db.execute(
        select(DoctorAvailability)
        .where(
            DoctorAvailability.doctor_id == doctor_id,
            DoctorAvailability.is_booked == False,
            DoctorAvailability.available_date >= date.today(),
        )
        .order_by(DoctorAvailability.available_date, DoctorAvailability.start_time)
    )

    return result.scalars().all()
