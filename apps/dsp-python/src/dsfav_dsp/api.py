from fastapi import FastAPI

app = FastAPI(title="DSFAV DSP")


@app.get("/health")
def health() -> dict[str, str]:
    return {"status": "ok", "service": "dsp"}
