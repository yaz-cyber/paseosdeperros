
from fastapi import HTTPException
import sqlite3
from datetime import datetime
import modelo

def revisar(datos, campos):
    for campo in campos:
        if campo not in datos:
            raise HTTPException(status_code=400, detail="No hay información " + campo)


# Paseadores
def crear_paseador(datos):
    revisar(datos, ["nombre", "telefono", "zona", "precio"])
    nuevo_id = modelo.guardar_paseador(datos["nombre"], datos["telefono"], datos["zona"], datos["precio"])
    return {"mensaje": "Se creó el registro de forma correcta", "id": nuevo_id}

def consultar_paseadores_controlador():
    return modelo.consultar_paseadores_modelo()

def consultar_paseador_controlador(id):
    paseador = modelo.consultar_paseador_modelo(id)
    if paseador is None:
        raise HTTPException(status_code=404, detail="El paseador no se encontró en bd")
    return paseador

def actualizar_paseador_controlador(id, datos):
    revisar(datos, ["nombre", "telefono", "zona", "precio"])
    modelo.actualizar_paseador_modelo(id, datos["nombre"], datos["telefono"], datos["zona"], datos["precio"])
    return {"mensaje": "Datos actualizados"}

def eliminar_paseador_controlador(id):
    modelo.eliminar_paseador_modelo(id)
    return {"mensaje": "Paseador eliminado"}


# Mascotas
def crear_mascota(datos):
    revisar(datos, ["nombre", "raza", "edad", "dueno"])
    nuevo_id = modelo.guardar_mascota(datos["nombre"], datos["raza"], datos["edad"], datos["dueno"])
    return {"mensaje": "Se creó el registro de forma correcta", "id": nuevo_id}

def consultar_mascotas_controlador():
    return modelo.consultar_mascotas_modelo()

def consultar_mascota_controlador(id):
    mascota = modelo.consultar_mascota_modelo(id)
    if mascota is None:
        raise HTTPException(status_code=404, detail="La mascota no se encontró en bd")
    return mascota

def actualizar_mascota_controlador(id, datos):
    revisar(datos, ["nombre", "raza", "edad", "dueno"])
    modelo.actualizar_mascota_modelo(id, datos["nombre"], datos["raza"], datos["edad"], datos["dueno"])
    return {"mensaje": "Datos actualizados"}

def eliminar_mascota_controlador(id):
    modelo.eliminar_mascota_modelo(id)
    return {"mensaje": "Mascota eliminada"}


# Citas
def revisar_datos_cita(datos):
    revisar(datos, ["mascota_id", "paseador_id", "fecha", "hora", "forma_pago"])
    try:
        hora = datetime.strptime(datos["hora"], "%H:%M")
    except (TypeError, ValueError):
        raise HTTPException(status_code=400, detail="La hora no es válida")
    if datos["hora"] != hora.strftime("%H:%M") or hora.minute != 0 or hora.hour < 7 or hora.hour > 19:
        raise HTTPException(status_code=400, detail="El horario debe ser en punto entre 07:00 y 19:00")
    try:
        datetime.strptime(datos["fecha"], "%Y-%m-%d")
    except (TypeError, ValueError):
        raise HTTPException(status_code=400, detail="La fecha no es válida")
    formas_pago = ["Efectivo contra servicio", "Transferencia", "Tarjeta contra servicio", "Otro"]
    if datos["forma_pago"] not in formas_pago:
        raise HTTPException(status_code=400, detail="La forma de pago no es válida")

def guarda_cita_controlador(datos):
    try:
        revisar_datos_cita(datos)
        nuevo_id = modelo.guardar_cita_modelo(
            datos["mascota_id"], datos["paseador_id"], datos["fecha"], datos["hora"], datos["forma_pago"]
        )
        return {"mensaje": "Cita creada", "id": nuevo_id}
    except ValueError as error:
        raise HTTPException(status_code=409, detail=str(error))
    except sqlite3.IntegrityError:
        raise HTTPException(status_code=400, detail="La mascota o el paseador no están registrados")

def consulta_citas_controlador():
    return modelo.consultar_citas_modelo()

def consultar_cita_controlador(id):
    cita = modelo.consultar_cita_modelo(id)
    if cita is None:
        raise HTTPException(status_code=404, detail="No existe cita con ese id")
    return cita

def actualizar_cita_controlador(id, datos):
    try:
        revisar_datos_cita(datos)
        actualizada = modelo.actualizar_cita_modelo(
            id, datos["mascota_id"], datos["paseador_id"], datos["fecha"], datos["hora"], datos["forma_pago"]
        )
        if not actualizada:
            raise HTTPException(status_code=404, detail="No existe cita con ese id")
        return {"mensaje": "Datos actualizados"}
    except ValueError as error:
        raise HTTPException(status_code=409, detail=str(error))
    except sqlite3.IntegrityError:
        raise HTTPException(status_code=400, detail="La mascota o el paseador no están registrados")

def eliminar_cita_controlador(id):
    if not modelo.eliminar_cita_modelo(id):
        raise HTTPException(status_code=404, detail="No existe cita con ese id")
    return {"mensaje": "Cita eliminada"}
