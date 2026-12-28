from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.routers import auth, doctors, appointments, admin

app = FastAPI(
    title="MediBook API",
    description="Doctor Appointment Booking System",
    version="1.0.0"
)

# CORS Middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000",
        "https://medi-book-virid.vercel.app",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Register routers
app.include_router(auth.router)
app.include_router(doctors.router)
app.include_router(appointments.router)
app.include_router(admin.router)


@app.get("/")
async def root():
    return {"message": "MediBook API is running"}