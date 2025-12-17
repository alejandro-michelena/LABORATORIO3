// script.js
// Archivo base para el laboratorio.
// NO deben modificar el HTML ni el CSS, solo trabajar aquí.

// API pública: JSONPlaceholder
// Documentación: https://jsonplaceholder.typicode.com/ (solo lectura)
// Ejemplo de endpoint que usaremos:
//   https://jsonplaceholder.typicode.com/posts?userId=1

// Paso 1: Referencias a elementos del DOM (ya tienes los IDs definidos en index.html).
const postForm = document.getElementById("postForm");
const userIdInput = document.getElementById("userIdInput");
const rememberUserCheckbox = document.getElementById("rememberUser");
const statusArea = document.getElementById("statusArea");
const postsList = document.getElementById("postsList");
const clearResultsBtn = document.getElementById("clearResultsBtn");

// Claves para localStorage
const LAST_USER_ID_KEY = "lab_fetch_last_user_id";
const POSTS_DATA_KEY = "lab_fetch_posts_data";


//FUNCION GENERAL:

function updateStatus(message, type = "default") {
    statusArea.innerHTML = `<p class="status-message">${message}</p>`;
    const statusMessageElement = statusArea.querySelector('.status-message');

    // Limpia todas las clases de estado previas
    statusMessageElement.classList.remove(
        "status-message--loading",
        "status-message--success",
        "status-message--error"
    );

    // Agrega la clase adecuada
    if (type === "loading") {
        statusMessageElement.classList.add("status-message--loading");
    } else if (type === "success") {
        statusMessageElement.classList.add("status-message--success");
    } else if (type === "error") {
        statusMessageElement.classList.add("status-message--error");
    }
}

// TODO 1:
// Al cargar la página:
// - Leer de localStorage el último userId usado (si existe) y colocarlo en el input.
//   Si hay valor, marcar el checkbox "rememberUser".
// - Leer de localStorage los posts guardados (si existen) y mostrarlos en la lista.
//   Si hay posts guardados, actualizar el área de estado indicando que se cargaron desde localStorage.
// Pista: window.addEventListener("DOMContentLoaded", ...)
document.addEventListener("DOMContentLoaded", function () {
    const lastUserId = localStorage.getItem(LAST_USER_ID_KEY);
    const lastPosts = localStorage.getItem(POSTS_DATA_KEY);

    if (lastUserId !== null){
        rememberUserCheckbox.checked = true;
        userIdInput.value = lastUserId;
    }

    if (lastPosts !== null) { 
        try {
            // Convertirlo de JSON string a arreglo
            const posts = JSON.parse(lastPosts); //usar json para convertir de string extraido de localStorage a arreglo 
            postsList.innerHTML = ""; // Limpiar cualquier resultado previo a la carga porsia (vi que se recomeinda)

            posts.forEach(post => { // Recorrer el arreglo de posts
                const listItem = document.createElement('li'); // Crear <li>
                listItem.classList.add('post-item');

                const title = document.createElement('p'); // Crear título
                title.classList.add('post-title');
                title.textContent = post.title;

                const body = document.createElement('p'); // Crear cuerpo
                body.classList.add('post-body');
                body.textContent = post.body;

                listItem.appendChild(title); // pone el titulo al <li> 
                listItem.appendChild(body); // pone el cuerpo a <li>
                postsList.appendChild(listItem); // agrega el <li> al <ul> 
            });

            // actualizar el area de estado
            updateStatus(`Publicaciones cargadas desde caché de localStorage (userId: ${lastUserId}).`, "default");

        } catch (e) {
            // Si hay error de parsea, eliminar dato corrupto del localStorage
            console.error("Error al parsear posts de localStorage. Datos eliminados.", e);
            localStorage.removeItem(POSTS_DATA_KEY);
            updateStatus("Error: Los posts guardados en caché están corruptos y fueron eliminados.", "error");
        }
    }
    
})


// TODO 2:
// Manejar el evento "submit" del formulario.
// - Prevenir el comportamiento por defecto.
// - Leer el valor de userId.
// - Validar que esté entre 1 y 10 (o mostrar mensaje de error).
// - Actualizar el área de estado a "Cargando..." con una clase de loading.
// - Llamar a una función que haga la petición fetch a la API.

postForm.addEventListener('submit', async function (event) {
    event.preventDefault();

    const userId = parseInt(userIdInput.value, 10);

    if (isNaN(userId) || userId < 1 || userId > 10) {
        updateStatus("ERROR: Por favor, ingrese un ID de usuario válido entre 1 y 10.", "error");
        return;
    }

    updateStatus("Cargando publicaciones...", "loading");

    // TODO 3:
    // Implementar una función async que reciba el userId y:
    // - Arme la URL: https://jsonplaceholder.typicode.com/posts?userId=VALOR
    // - Use fetch para hacer la petición GET.
    // - Valide que la respuesta sea ok (response.ok).
    // - Convierta la respuesta a JSON.
    // - Actualice el área de estado a "Éxito" o similar.
    // - Muestre los resultados en la lista usando otra función (ver TODO 4).
    // - Maneje errores (try/catch) y muestre mensaje de error en statusArea.

    try {
        const url = `https://jsonplaceholder.typicode.com/posts?userId=${userId}`;

        const response = await fetch(url);

        if (!response.ok) {
            throw new Error(`Error en la API: ${response.status} ${response.statusText}`);
        }

        const data = await response.json();

        updateStatus(`Carga exitosa: ${data.length} publicaciones encontradas.`, "success");

        // TODO 4:
        // Crear una función que reciba un arreglo de publicaciones y:
        // - Limpie cualquier resultado previo en postsList.
        // - Para cada post, cree un <li> con clase "post-item".
        // - Dentro agregue un título (h3 o p con clase "post-title") y el cuerpo (p con clase "post-body").
        // - Inserte los elementos en el DOM.
        // - IMPORTANTE: Después de mostrar los posts, guardarlos en localStorage usando la clave POSTS_DATA_KEY.
        //   Recuerda que localStorage solo guarda strings, así que usa JSON.stringify() para convertir el arreglo.

        postsList.innerHTML = ""; 

        data.forEach(post => {
            const listItem = document.createElement('li');
            listItem.classList.add('post-item');

            const title = document.createElement('p');
            title.classList.add('post-title');
            title.textContent = post.title;

            const body = document.createElement('p');
            body.classList.add('post-body');
            body.textContent = post.body;

            listItem.appendChild(title);
            listItem.appendChild(body);
            postsList.appendChild(listItem);
        });

        try {
            const postsJSON = JSON.stringify(data); //pasando de formatos complejos de JSCRIPT a string para el local storage
            localStorage.setItem(POSTS_DATA_KEY, postsJSON);
        } catch (e) {
            console.error("Error al guardar posts en localStorage:", e); //mensaje error y return del mismo
        }

    } catch (error) {
        console.error("Error al obtener publicaciones:", error);
        updateStatus(`Error al cargar: ${error.message}`, "error");
        postsList.innerHTML = "";
        localStorage.removeItem(POSTS_DATA_KEY);
    }
});

// TODO 5:
// Si el checkbox "rememberUser" está marcado cuando se hace una consulta
// exitosa, guardar el userId en localStorage. Si no, limpiar ese valor
//GUARDAR ID ON CLICK
rememberUserCheckbox.addEventListener('click', function () {
    // --- TODO 5: Guardar o limpiar el último userld en localStorage ---
        if (rememberUserCheckbox.checked) {
            localStorage.setItem(LAST_USER_ID_KEY, parseInt(userIdInput.value, 10));
        } else {
            localStorage.removeItem(LAST_USER_ID_KEY); //revertir la seleccion
        }
})

// TODO 6:
// Agregar un evento al botón "Limpiar resultados" que:
// - Vacíe la lista de publicaciones
// - Restablezca el mensaje de estado a "Aún no se ha hecho ninguna petición"
// - Elimine los posts guardados en localStorage (usando la clave POSTS_DATA_KEY)

clearResultsBtn.addEventListener('click', function () {
    // - Vacíe la lista de publicaciones
    postsList.innerHTML = "";

    // - Elimine los posts guardados en localStorage
    localStorage.removeItem(POSTS_DATA_KEY);

    // - Restablezca el mensaje de estado a "Aún no se ha hecho ninguna petición"
    // - Quita clases de estado especiales (error, success, loading) si las usaste
    updateStatus("Aún no se ha hecho ninguna petición", "default");
});