from pydantic import BaseModel, ConfigDict, Field,EmailStr


class DoctorCreate(BaseModel):
    specialization: str
    qualification: str
    experience: int = Field(ge=0)
    consultation_fee: float = Field(gt=0)
    bio: str | None = None


class DoctorResponse(BaseModel):
    id: int
    user_id: int
    specialization: str
    qualification: str
    experience: int
    consultation_fee: float
    bio: str | None
    is_available: bool

    model_config = ConfigDict(from_attributes=True)



class AdminDoctorCreate(BaseModel):
    full_name: str = Field(min_length=3, max_length=100)
    email: EmailStr
    password: str = Field(min_length=8)

    specialization: str = Field(min_length=2, max_length=100)
    qualification: str = Field(min_length=2, max_length=150)
    experience: int = Field(ge=0)
    consultation_fee: float = Field(gt=0)
    bio: str | None = None

    model_config = ConfigDict(str_strip_whitespace=True)


class DoctorDetailsResponse(BaseModel):
    id: int
    user_id: int
    full_name: str
    specialization: str
    qualification: str
    experience: int
    consultation_fee: float
    bio: str | None
    is_available: bool

    model_config = ConfigDict(from_attributes=True)

class AdminDoctorUpdate(BaseModel):
    full_name: str | None = Field(
        default=None,
        min_length=3,
        max_length=100
    )

    specialization: str | None = Field(
        default=None,
        min_length=2,
        max_length=100
    )

    qualification: str | None = Field(
        default=None,
        min_length=2,
        max_length=150
    )

    experience: int | None = Field(
        default=None,
        ge=0
    )

    consultation_fee: float | None = Field(
        default=None,
        gt=0
    )

    bio: str | None = None

    is_available: bool | None = None

    model_config = ConfigDict(str_strip_whitespace=True)
