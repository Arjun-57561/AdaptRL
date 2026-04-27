from pydantic import BaseModel


class TrainingStatus(BaseModel):
    training_running: bool
    message: str
