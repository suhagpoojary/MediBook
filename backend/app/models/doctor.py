from sqlalchemy import Column, Integer, String, Float, ForeignKey, Text,Boolean
from app.database import Base


class Doctor(Base):

    __tablename__ = "doctors"

    id = Column(Integer, primary_key=True, index=True)

    user_id = Column(
        Integer,
        ForeignKey("users.id"),
        unique=True,
        nullable=False
    )

    specialization = Column(String(100), nullable=False)

    qualification = Column(String(150), nullable=False)

    experience = Column(Integer, nullable=False)

    consultation_fee = Column(Float, nullable=False)

    bio = Column(Text, nullable=True)

    is_available = Column(Boolean, default=True, nullable=False)