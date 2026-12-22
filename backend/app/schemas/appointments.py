from pydantic import BaseModel, ConfigDict, Field
from datetime import date, time


# Doctor creates available time slots
class AvailabilityCreate(BaseModel):
    available_date: date
    start_time: time
    end_time: time


# Return availability information
class AvailabilityResponse(BaseModel):
    id: int
    doctor_id: int
    available_date: date
    start_time: time
    end_time: time
    is_booked: bool

    model_config = ConfigDict(from_attributes=True)


# Patient books an appointment
class AppointmentCreate(BaseModel):
    doctor_id: int
    appointment_date: date
    appointment_time: time
    reason: str | None = None


# Return appointment information
class AppointmentResponse(BaseModel):
    id: int
    patient_id: int
    doctor_id: int

    appointment_date: date
    appointment_time: time

    status: str
    reason: str | None

    doctor_name: str | None = None
    specialization: str | None = None
    patient_name:str |None = None

    model_config = ConfigDict(from_attributes=True)