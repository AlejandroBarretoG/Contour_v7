// contour_script_manager.js
(function() {
    'use strict';
    
    // Lista de todos los módulos que necesita la aplicación Contour Designer.
    // El orden es CRÍTICO debido a las dependencias.
    const scripts = [
        // Utilidades base
        'color_utils.js', // Dependencia de ColorPicker
        
        // Módulos de la UI y Generación de CSS
        'color_picker.js', // Reutilizado de Gradiant
        'contour_css_generator.js', // CRÍTICO: Genera border-radius y clip-path
        
        // Módulos de Gestión de Estado y UI
        'radius_settings_manager.js', // Nuevo: Controles de los 8 inputs de radio
        'shadow_list_manager.js', // Nuevo: Gestión de la lista de box-shadow
        'contour_settings_manager.js', // Nuevo: Controles generales (tipo de forma, borde)
        'contour_preview_manager.js', // Nuevo: Gestión de la interacción en el preview (arrastre de esquinas)
        
        // Lógica Principal
        'contour_app.js' // Debe ser el último para inicializar la aplicación.
    ];

    // Esta lógica calcula la ruta a la carpeta 'tools' correctamente, asumiendo
    // que este script reside fuera de 'tools/', al mismo nivel que 'style.css'.
    const base_path = document.currentScript.src.substring(0, document.currentScript.src.lastIndexOf("/") + 1) + 'tools/';
    
    let scriptsLoaded = 0;

    const onScriptLoad = () => {
        scriptsLoaded++;
        // Cuando todos los scripts se han cargado, se dispara el evento.
        if (scriptsLoaded === scripts.length) {
            document.dispatchEvent(new CustomEvent('modulesLoaded'));
        }
    };

    // Recorre la lista y crea una etiqueta <script> para cada archivo.
    scripts.forEach(script_name => {
        const script = document.createElement('script');
        script.src = base_path + script_name;
        script.onload = onScriptLoad;
        script.onerror = () => console.error(`Error al cargar el script: ${script_name}`);
        document.head.appendChild(script);
    });

    // Nota: El archivo HTML debe tener el siguiente bloque para iniciar:
    /*
    <script>
        document.addEventListener('modulesLoaded', () => {
            if(window.ContourTools && window.ContourTools.initializeApp) {
                window.ContourTools.initializeApp(); // Inicia la app de Contour Designer
            }
        });
    </script>
    */
})();