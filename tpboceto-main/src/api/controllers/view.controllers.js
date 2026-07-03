export const indexView = async (req, res) => {
    res.render("index", { title: "Dashboard", about: "Panel principal del Administrador" });
}

// Vista consultar
export const getView = (req, res) => {
    res.render("get", { title: "Consultar", about: "Consultar producto por id:" }); 
}

// Vista crear
export const postView = (req, res) => {
    res.render("post", { title: "Crear", about: "Crear producto" }); 
}

// Vista modificar
export const putView = (req, res) => {
    res.render("put", { title: "Modificar", about: "Modificar producto por id:" }); 
}

// Vista eliminar
export const deleteView = (req, res) => {
    res.render("delete", { title: "Eliminar", about: "Eliminar producto por id:" }); 
}