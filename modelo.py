import sqlite3


def conectar():
    conexion = sqlite3.connect("paseadores.db")
    conexion.row_factory = sqlite3.Row
    conexion.execute("PRAGMA foreign_keys = ON")
    return conexion


def crear_tablas():
    conexion = conectar()
    conexion.execute("""
        CREATE TABLE IF NOT EXISTS paseadores (
            id       INTEGER PRIMARY KEY AUTOINCREMENT,
            nombre   TEXT    NOT NULL,
            telefono TEXT    NOT NULL,
            zona     TEXT    NOT NULL,
            precio   INTEGER NOT NULL
        )
    """)

    conexion.execute("""
        CREATE TABLE IF NOT EXISTS mascotas (
            id     INTEGER PRIMARY KEY AUTOINCREMENT,
            nombre TEXT    NOT NULL,
            raza   TEXT    NOT NULL,
            edad   INTEGER NOT NULL,
            dueno  TEXT    NOT NULL
        )
    """)

    conexion.execute("""
        CREATE TABLE IF NOT EXISTS citas (
            id          INTEGER PRIMARY KEY AUTOINCREMENT,
            mascota_id  INTEGER NOT NULL,
            paseador_id INTEGER NOT NULL,
            fecha       TEXT    NOT NULL,
            hora        TEXT    NOT NULL DEFAULT '09:00',
            forma_pago TEXT    NOT NULL DEFAULT 'Efectivo contra servicio',
            estado      TEXT    NOT NULL DEFAULT 'pendiente',
            FOREIGN KEY (mascota_id)  REFERENCES mascotas(id),
            FOREIGN KEY (paseador_id) REFERENCES paseadores(id)
        )
    """)

    columnas_citas = {columna["name"] for columna in conexion.execute("PRAGMA table_info(citas)").fetchall()}
    if "hora" not in columnas_citas:
        conexion.execute("ALTER TABLE citas ADD COLUMN hora TEXT NOT NULL DEFAULT '09:00'")
    if "forma_pago" not in columnas_citas:
        conexion.execute("ALTER TABLE citas ADD COLUMN forma_pago TEXT NOT NULL DEFAULT 'Efectivo contra servicio'")
    conexion.commit()
    conexion.close()


# PASEADORES

def guardar_paseador(nombre, telefono, zona, precio):
    conexion = conectar()
    cursor = conexion.execute(
        "INSERT INTO paseadores(nombre,telefono,zona,precio) VALUES(?,?,?,?)",
        (nombre, telefono, zona, precio)
    )
    conexion.commit()
    conexion.close()
    return cursor.lastrowid


def consultar_paseadores_modelo():
    conexion = conectar()
    registro_paseadores = conexion.execute("SELECT * FROM paseadores").fetchall()
    conexion.close()
    lista_paseadores = []
    for rp in registro_paseadores:
        lista_paseadores.append(dict(rp))
    return lista_paseadores


def consultar_paseador_modelo(id):
    conexion = conectar()
    registro_paseador = conexion.execute(
        "SELECT * FROM paseadores WHERE id = ?",
        (id,)
    ).fetchone()
    conexion.close()
    if registro_paseador is None:
        return None
    return dict(registro_paseador)


def actualizar_paseador_modelo(id, nombre, telefono, zona, precio):
    conexion = conectar()
    conexion.execute(
        "UPDATE paseadores SET nombre=?,telefono=?,zona=?,precio=? WHERE id=?",
        (nombre, telefono, zona, precio, id)
    )
    conexion.commit()
    conexion.close()


def eliminar_paseador_modelo(id):
    conexion = conectar()
    conexion.execute("DELETE FROM citas WHERE paseador_id=?", (id,))
    conexion.execute("DELETE FROM paseadores WHERE id=?", (id,))
    conexion.commit()
    conexion.close()


# MASCOTAS

def guardar_mascota(nombre, raza, edad, dueno):
    conexion = conectar()
    cursor = conexion.execute(
        "INSERT INTO mascotas(nombre,raza,edad,dueno) VALUES(?,?,?,?)",
        (nombre, raza, edad, dueno)
    )
    conexion.commit()
    conexion.close()
    return cursor.lastrowid


def consultar_mascotas_modelo():
    conexion = conectar()
    registro_mascotas = conexion.execute("SELECT * FROM mascotas").fetchall()
    conexion.close()
    lista_mascotas = []
    for rm in registro_mascotas:
        lista_mascotas.append(dict(rm))
    return lista_mascotas


def consultar_mascota_modelo(id):
    conexion = conectar()
    registro_mascota = conexion.execute(
        "SELECT * FROM mascotas WHERE id = ?",
        (id,)
    ).fetchone()
    conexion.close()
    if registro_mascota is None:
        return None
    return dict(registro_mascota)


def actualizar_mascota_modelo(id, nombre, raza, edad, dueno):
    conexion = conectar()
    conexion.execute(
        "UPDATE mascotas SET nombre=?,raza=?,edad=?,dueno=? WHERE id=?",
        (nombre, raza, edad, dueno, id)
    )
    conexion.commit()
    conexion.close()


def eliminar_mascota_modelo(id):
    conexion = conectar()
    conexion.execute("DELETE FROM citas WHERE mascota_id=?", (id,))
    conexion.execute("DELETE FROM mascotas WHERE id=?", (id,))
    conexion.commit()
    conexion.close()


# CITAS

def guardar_cita_modelo(mascota_id, paseador_id, fecha, hora, forma_pago):
    conexion = conectar()
    conexion.execute("BEGIN IMMEDIATE")
    cita_existente = conexion.execute(
        "SELECT id FROM citas WHERE paseador_id=? AND fecha=? AND hora=?",
        (paseador_id, fecha, hora)
    ).fetchone()
    if cita_existente is not None:
        conexion.rollback()
        conexion.close()
        raise ValueError("El paseador ya tiene una cita en ese horario")
    try:
        cursor = conexion.execute(
            "INSERT INTO citas(mascota_id,paseador_id,fecha,hora,forma_pago) VALUES(?,?,?,?,?)",
            (mascota_id, paseador_id, fecha, hora, forma_pago)
        )
    except sqlite3.IntegrityError:
        conexion.rollback()
        conexion.close()
        raise
    conexion.commit()
    conexion.close()
    return cursor.lastrowid


def consultar_citas_modelo():
    conexion = conectar()
    registro_mascotas = conexion.execute("""
        SELECT citas.id, citas.fecha, citas.hora, citas.forma_pago, citas.estado,
               mascotas.nombre AS mascota,
               mascotas.dueno AS dueno,
               paseadores.nombre AS paseador
        FROM citas
        JOIN mascotas ON citas.mascota_id = mascotas.id
        JOIN paseadores ON citas.paseador_id = paseadores.id
    """).fetchall()
    conexion.close()
    lista_citas = []
    for rm in registro_mascotas:
        lista_citas.append(dict(rm))
    return lista_citas


def consultar_cita_modelo(cita_id):
    conexion = conectar()
    registro_cita = conexion.execute(
        "SELECT * FROM citas WHERE id = ?",
        (cita_id,)
    ).fetchone()
    conexion.close()
    if registro_cita is None:
        return None
    return dict(registro_cita)


def actualizar_cita_modelo(id, mascota_id, paseador_id, fecha, hora, forma_pago):
    conexion = conectar()
    conexion.execute("BEGIN IMMEDIATE")
    cita_existente = conexion.execute(
        "SELECT id FROM citas WHERE paseador_id=? AND fecha=? AND hora=? AND id<>?",
        (paseador_id, fecha, hora, id)
    ).fetchone()
    if cita_existente is not None:
        conexion.rollback()
        conexion.close()
        raise ValueError("El paseador ya tiene una cita en ese horario")
    try:
        cursor = conexion.execute(
            "UPDATE citas SET mascota_id=?,paseador_id=?,fecha=?,hora=?,forma_pago=? WHERE id=?",
            (mascota_id, paseador_id, fecha, hora, forma_pago, id)
        )
    except sqlite3.IntegrityError:
        conexion.rollback()
        conexion.close()
        raise
    conexion.commit()
    actualizada = cursor.rowcount > 0
    conexion.close()
    return actualizada


def eliminar_cita_modelo(id):
    conexion = conectar()
    cursor = conexion.execute("DELETE FROM citas WHERE id=?", (id,))
    conexion.commit()
    eliminada = cursor.rowcount > 0
    conexion.close()
    return eliminada

