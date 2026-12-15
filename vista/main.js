let urlApi = "http://127.0.0.1:8000"

let paseadorEditar = null
let mascotaEditar = null
let citaEditar = null

async function consultarPaseadores() {
    let respuesta = await fetch(urlApi + "/paseadores")
    let paseadores = await respuesta.json()

    let tarjetas = ""
    let opciones = `<option value="">Seleccione un paseador</option>`

    for (let p of paseadores) {
        tarjetas += `<article class="tarjeta">
                     <p>${p.nombre}</p>
                     <p>${p.zona}</p>
                     <p>${p.telefono}</p>
                     <p>${p.precio}</p>
                     <button type="button" data-accion="editar" data-id="${p.id}">Editar</button>
                     <button type="button" data-accion="borrar" data-id="${p.id}">Borrar</button>
                     </article>`
        opciones += `<option value="${p.id}">${p.nombre} - $${p.precio}</option>`
    }

    document.getElementById("paseadores").innerHTML = tarjetas
    document.getElementById("citaPaseador").innerHTML = opciones
}

async function consultarMascotas() {
    let respuesta = await fetch(urlApi + "/mascotas")
    let mascotas = await respuesta.json()

    let tarjetas = ""
    let opciones = `<option value="">Seleccione una mascota</option>`

    for (let m of mascotas) {
        tarjetas += `<article class="tarjeta">
                     <p>${m.nombre}</p>
                     <p>${m.raza}</p>
                     <p>${m.edad}</p>
                     <p>${m.dueno}</p>
                     <button type="button" data-accion="editar" data-id="${m.id}">Editar</button>
                     <button type="button" data-accion="borrar" data-id="${m.id}">Borrar</button>
                     </article>`
        opciones += `<option value="${m.id}">${m.nombre} - ${m.dueno}</option>`
    }

    document.getElementById("mascotas").innerHTML = tarjetas
    document.getElementById("citaMascota").innerHTML = opciones
}

async function consultarCitas() {
    let respuesta = await fetch(urlApi + "/citas")
    let citas = await respuesta.json()

    let tarjetas = ""
    for (let c of citas) {
        tarjetas += `<article class="tarjeta">
                     <p>Mascota: ${c.mascota}</p>
                     <p>Dueño: ${c.dueno}</p>
                     <p>Paseador: ${c.paseador}</p>
                     <p>Fecha: ${c.fecha}</p>
                     <p>Estado: ${c.estado}</p>
                     <button type="button" data-accion="editar" data-id="${c.id}">Editar</button>
                     <button type="button" data-accion="borrar" data-id="${c.id}">Borrar</button>
                     </article>`
    }
    document.getElementById("citas").innerHTML = tarjetas
}

async function consultar() {
    try {
        await consultarPaseadores()
        await consultarMascotas()
        await consultarCitas()
    } catch (error) {
        alert("No se pudo conectar a la API")
    }
}

async function crearPaseador() {
    let datos = {
        nombre: document.getElementById("paseadorNombre").value,
        telefono: document.getElementById("paseadorTelefono").value,
        zona: document.getElementById("paseadorZona").value,
        precio: Number(document.getElementById("paseadorPrecio").value)
    }

    let respuesta = await fetch(urlApi + "/paseadores", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(datos)
    })

    if (!respuesta.ok) {
        let error = await respuesta.json()
        alert(error.detail)
        return
    }

    document.getElementById("formPaseador").reset()
    consultar()
}

async function actualizarPaseador() {
    let datos = {
        nombre: document.getElementById("paseadorNombre").value,
        telefono: document.getElementById("paseadorTelefono").value,
        zona: document.getElementById("paseadorZona").value,
        precio: Number(document.getElementById("paseadorPrecio").value)
    }

    let respuesta = await fetch(urlApi + "/paseadores/" + paseadorEditar, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(datos)
    })

    if (!respuesta.ok) {
        let error = await respuesta.json()
        alert(error.detail)
        return
    }

    document.getElementById("formPaseador").reset()
    document.getElementById("btnPaseador").textContent = "Guardar"
    paseadorEditar = null
    consultar()
}

async function editarPaseador(id) {
    let respuesta = await fetch(urlApi + "/paseadores/" + id)
    let p = await respuesta.json()

    document.getElementById("paseadorNombre").value = p.nombre
    document.getElementById("paseadorTelefono").value = p.telefono
    document.getElementById("paseadorZona").value = p.zona
    document.getElementById("paseadorPrecio").value = p.precio
    document.getElementById("btnPaseador").textContent = "Actualizar"
    paseadorEditar = id
}

async function borrarPaseador(id) {
    if (!confirm("¿Estás seguro de eliminar este paseador?")) {
        return
    }

    let respuesta = await fetch(urlApi + "/paseadores/" + id, {
        method: "DELETE"
    })

    if (!respuesta.ok) {
        let error = await respuesta.json()
        alert(error.detail)
        return
    }

    consultar()
}

async function crearMascota() {
    let datos = {
        nombre: document.getElementById("mascotaNombre").value,
        raza: document.getElementById("mascotaRaza").value,
        edad: Number(document.getElementById("mascotaEdad").value),
        dueno: document.getElementById("mascotaDueno").value
    }

    let respuesta = await fetch(urlApi + "/mascotas", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(datos)
    })

    if (!respuesta.ok) {
        let error = await respuesta.json()
        alert(error.detail)
        return
    }

    document.getElementById("formMascota").reset()
    consultar()
}

async function actualizarMascota() {
    let datos = {
        nombre: document.getElementById("mascotaNombre").value,
        raza: document.getElementById("mascotaRaza").value,
        edad: Number(document.getElementById("mascotaEdad").value),
        dueno: document.getElementById("mascotaDueno").value
    }

    let respuesta = await fetch(urlApi + "/mascotas/" + mascotaEditar, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(datos)
    })

    if (!respuesta.ok) {
        let error = await respuesta.json()
        alert(error.detail)
        return
    }

    document.getElementById("formMascota").reset()
    document.getElementById("btnMascota").textContent = "Guardar"
    mascotaEditar = null
    consultar()
}

async function editarMascota(id) {
    let respuesta = await fetch(urlApi + "/mascotas/" + id)
    let m = await respuesta.json()

    document.getElementById("mascotaNombre").value = m.nombre
    document.getElementById("mascotaRaza").value = m.raza
    document.getElementById("mascotaEdad").value = m.edad
    document.getElementById("mascotaDueno").value = m.dueno
    document.getElementById("btnMascota").textContent = "Actualizar"
    mascotaEditar = id
}

async function borrarMascota(id) {
    if (!confirm("¿Estás seguro de eliminar esta mascota?")) {
        return
    }

    let respuesta = await fetch(urlApi + "/mascotas/" + id, {
        method: "DELETE"
    })

    if (!respuesta.ok) {
        let error = await respuesta.json()
        alert(error.detail)
        return
    }

    consultar()
}

async function guardarCita() {
    let datos = {
        mascota_id: Number(document.getElementById("citaMascota").value),
        paseador_id: Number(document.getElementById("citaPaseador").value),
        fecha: document.getElementById("citaFecha").value
    }

    let respuesta
    if (citaEditar) {
        respuesta = await fetch(urlApi + "/citas/" + citaEditar, {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(datos)
        })
    } else {
        respuesta = await fetch(urlApi + "/citas", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(datos)
        })
    }

    if (!respuesta.ok) {
        let error = await respuesta.json()
        alert(error.detail)
        return
    }

    document.getElementById("formCita").reset()
    document.getElementById("btnCita").textContent = "Agendar"
    citaEditar = null
    consultar()
}

async function editarCita(id) {
    let respuesta = await fetch(urlApi + "/citas/" + id)
    let c = await respuesta.json()

    document.getElementById("citaMascota").value = c.mascota_id
    document.getElementById("citaPaseador").value = c.paseador_id
    document.getElementById("citaFecha").value = c.fecha
    document.getElementById("btnCita").textContent = "Actualizar"
    citaEditar = id
}

async function borrarCita(id) {
    if (!confirm("¿Estás seguro de eliminar esta cita?")) {
        return
    }

    let respuesta = await fetch(urlApi + "/citas/" + id, {
        method: "DELETE"
    })

    if (!respuesta.ok) {
        let error = await respuesta.json()
        alert(error.detail)
        return
    }

    consultar()
}

// Carga inicial
consultar()

// Eventos
document.getElementById("formPaseador").addEventListener("submit", function (evento) {
    evento.preventDefault()
    if (paseadorEditar) {
        actualizarPaseador()
    } else {
        crearPaseador()
    }
})

document.getElementById("paseadores").addEventListener("click", function (evento) {
    let accion = evento.target.dataset.accion
    let id = evento.target.dataset.id

    if (accion === "editar") {
        editarPaseador(id)
    } else if (accion === "borrar") {
        borrarPaseador(id)
    }
})

document.getElementById("formMascota").addEventListener("submit", function (evento) {
    evento.preventDefault()
    if (mascotaEditar) {
        actualizarMascota()
    } else {
        crearMascota()
    }
})

document.getElementById("mascotas").addEventListener("click", function (evento) {
    let accion = evento.target.dataset.accion
    let id = evento.target.dataset.id

    if (accion === "editar") {
        editarMascota(id)
    } else if (accion === "borrar") {
        borrarMascota(id)
    }
})

document.getElementById("formCita").addEventListener("submit", function (evento) {
    evento.preventDefault()
    guardarCita()
})

document.getElementById("citas").addEventListener("click", function (evento) {
    let accion = evento.target.dataset.accion
    let id = evento.target.dataset.id

    if (accion === "editar") {
        editarCita(id)
    } else if (accion === "borrar") {
        borrarCita(id)
    }
})
