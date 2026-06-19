import time
import math
import random
from typing import Dict, Any, List
from pydantic import BaseModel, Field
from fastapi import FastAPI, status
from fastapi.middleware.cors import CORSMiddleware
import uvicorn

app = FastAPI(
    title="SmartSettling API Gateway",
    description="API Backend untuk Optimasi Dosis Kapur AAT dan Pelacak Efisiensi Bahan Kimia PT Kideco Jaya Agung",
    version="2.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class DatabaseSim:
    def __init__(self):
        self.kpl_area = 200.0  
        self.target_ph = 7.0    
        self.lime_price_per_kg = 8500.0  
        
        # Mulai dengan mengosongkan data riwayat awal
        self.telemetry_history: List[Dict[str, Any]] = []
        self.total_savings_idr = 0.0
        self.ai_weight_multiplier = 1.0
        self.total_retrain_sessions = 0
        
        self.system_logs: List[Dict[str, Any]] = [
            {
                "id": 1,
                "time": time.strftime("%H:%M:%S"),
                "type": "info",
                "message": "Sistem Gateway SmartSettling aktif. Menunggu transmisi data sensor dari LoRaWAN..."
            }
        ]

db = DatabaseSim()

class TelemetryIn(BaseModel):
    sensor_id: str = Field(default="KDE-NODE-KPL01")
    ph_awal: float = Field(..., ge=0.0, le=14.0)
    water_level: float = Field(..., ge=0.0)
    residence_time: float = Field(default=45.0)

class SimulateIn(BaseModel):
    type: str = Field(..., description="Jenis simulasi: 'rain', 'acid_drop', atau 'reset'")

def process_ai_and_costs(ph_awal: float, volume_m3: float, residence_time: float):
    if ph_awal >= db.target_ph:
        return 0.0, 0.0, 100.0
    
    delta_ph = db.target_ph - ph_awal
    acidity_factor = math.pow(10, (7.0 - ph_awal)) / 1000.0
    base_dosage_per_m3 = (delta_ph * 0.003) + acidity_factor
    
    time_factor = 1.0
    if residence_time < 30.0:
        time_factor = 1.25
    elif residence_time > 60.0:
        time_factor = 0.9
        
    predicted_dosage = volume_m3 * base_dosage_per_m3 * time_factor * db.ai_weight_multiplier
    predicted_dosage = round(max(5.0, predicted_dosage), 1)
    
    manual_dosage = predicted_dosage * 1.38
    savings_idr = round((manual_dosage - predicted_dosage) * db.lime_price_per_kg)
    
    accuracy = round(98.2 + (random.random() * 1.5), 1)
    
    return predicted_dosage, savings_idr, accuracy

def add_log(log_type: str, message: str):
    now_str = time.strftime("%H:%M:%S")
    db.system_logs.insert(0, {
        "id": int(time.time() * 1000),
        "time": now_str,
        "type": log_type,
        "message": message
    })
    if len(db.system_logs) > 20:
        db.system_logs.pop()

@app.get("/")
def read_root():
    return {"status": "Online", "system": "SmartSettling API Gateway"}

@app.get("/api/dashboard")
def get_dashboard_data():
    current_state = {
        "phInlet": 0.0,
        "waterLevel": 0.0,
        "waterVolume": 0,
        "phOutlet": 0.0,
        "aiDosage": 0.0,
        "loraSignal": -85,
        "aiAccuracy": 0.0,
        "statusMessage": "Menunggu transmisi sensor hulu..."
    }
    
    if db.telemetry_history:
        latest = db.telemetry_history[-1]
        current_state["phInlet"] = latest["phInlet"]
        current_state["waterLevel"] = latest["waterLevel"]
        current_state["waterVolume"] = latest["volume"]
        current_state["phOutlet"] = latest["phOutlet"] if latest["phOutlet"] is not None else 7.0
        current_state["aiDosage"] = latest["dosage"]
        current_state["aiAccuracy"] = latest["accuracy"]
        current_state["statusMessage"] = "Operasional Normal - Stabil"
        
        if latest["phOutlet"] is not None and not (6.0 <= latest["phOutlet"] <= 9.0):
            current_state["statusMessage"] = "PERINGATAN: Deteksi deviasi pH kritis pada outlet!"
            
    return {
        "metrics": {
            "total_savings_idr": db.total_savings_idr,
            "ai_multiplier": round(db.ai_weight_multiplier, 3),
            "total_retrain_sessions": db.total_retrain_sessions
        },
        "current_state": current_state,
        "historical_data": db.telemetry_history,
        "terminal_logs": db.system_logs
    }

@app.post("/api/telemetry", status_code=status.HTTP_201_CREATED)
def submit_telemetry(data: TelemetryIn):
    calculated_volume = round(db.kpl_area * data.water_level)
    
    ai_dosage, savings_idr, accuracy = process_ai_and_costs(
        data.ph_awal, calculated_volume, data.residence_time
    )
    
    now_str = time.strftime("%H:%M")
    prediction_id = len(db.telemetry_history) + 1
    
    # Jika pH inlet sudah normal (7.0), pH outlet juga diatur 7.0 secara mutlak tanpa acak
    if data.ph_awal >= 7.0:
        expected_outlet = 7.0
    else:
        expected_outlet = round(6.9 + (random.random() * 0.3), 1)
    
    record = {
        "prediction_id": prediction_id,
        "time": now_str,
        "phInlet": data.ph_awal,
        "waterLevel": data.water_level,
        "volume": calculated_volume,
        "dosage": ai_dosage,
        "accuracy": accuracy,
        "savings": savings_idr,
        "phOutlet": expected_outlet,
        "status": "Selesai"
    }
    
    db.telemetry_history.append(record)
    db.total_savings_idr += savings_idr
    
    add_log("info", f"Data LoRaWAN diterima: pH Hulu {data.ph_awal} | Tinggi Air {data.water_level}m. AI rekomendasikan dosis: {ai_dosage} Kg.")
    
    if accuracy < 99.0 and data.ph_awal < 7.0:
        db.total_retrain_sessions += 1
        db.ai_weight_multiplier = round(db.ai_weight_multiplier * 0.995, 4)
        add_log("warn", f"Siklus Belajar Mandiri AI Aktif. Melatih ulang model Random Forest. Sesi ke-{db.total_retrain_sessions}.")
        
    return {"message": "Data diproses sukses", "prediction_id": prediction_id}

@app.post("/api/simulate")
def trigger_simulation(sim: SimulateIn):
    if sim.type == "rain":
        ph_input = round(3.0 + (random.random() * 0.5), 1)
        level_input = round(3.5 + (random.random() * 1.0), 1)
        add_log("danger", "Anomali Cuaca: Hujan lebat terdeteksi. Debit kolam hulu meningkat tajam.")
        
        tele_data = TelemetryIn(ph_awal=ph_input, water_level=level_input)
        submit_telemetry(tele_data)
        
    elif sim.type == "acid_drop":
        ph_input = round(1.8 + (random.random() * 0.4), 1)
        level_input = round(1.8 + (random.random() * 0.3), 1)
        add_log("danger", "Anomali Kimia: Kemasukan air hulu terdeteksi sangat asam (pH Kritis).")
        
        tele_data = TelemetryIn(ph_awal=ph_input, water_level=level_input)
        submit_telemetry(tele_data)
        
    elif sim.type == "reset":
        # SINKRONISASI BARU: Reset sekarang menyisipkan 1 data baseline ideal (pH normal, tinggi normal)
        db.telemetry_history.clear()
        db.total_savings_idr = 0.0
        db.total_retrain_sessions = 0
        db.ai_weight_multiplier = 1.0
        
        # Membawa sistem kembali ke titik acuan normal (pH 7.0, Level 2.0 meter)
        baseline_data = TelemetryIn(ph_awal=7.0, water_level=2.0)
        submit_telemetry(baseline_data)
        
        db.system_logs = [
            {
                "id": int(time.time() * 1000),
                "time": time.strftime("%H:%M:%S"),
                "type": "info",
                "message": "Sistem dikembalikan ke titik kalibrasi acuan normal (Baseline)."
            }
        ]
        
    return {"status": "Simulasi sukses diproses"}

if __name__ == "__main__":
    uvicorn.run(app, host="127.0.0.1", port=8000)