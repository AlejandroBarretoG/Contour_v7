// tools/shadow_list_manager.js
(function() {
    'use strict';
    window.ContourTools = window.ContourTools || {};

    class ShadowListManager {
        constructor(container) {
            this.container = container;
            this.state = { shadows: [], activeShadowIndex: 0 };
            this._createUI();
            this._initEventListeners();
        }

        _createUI() {
            this.container.classList.add('shadow-section'); // Clase para estilos
            this.container.innerHTML = `
                <div class="list-header" style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px;">
                    <p class="section-title" style="margin-bottom: 0;">SOMBRAS (Box Shadow)</p>
                    <button id="add-shadow-btn" title="Añadir Sombra" class="layer-visualizer-btn">
                        <span class="material-symbols-outlined">add</span>
                    </button>
                </div>
                <div class="shadow-list"></div>
            `;
            this.listContainer = this.container.querySelector('.shadow-list');
            this.addShadowBtn = this.container.querySelector('#add-shadow-btn');
        }

        update(state) {
            this.state.shadows = state.shadows || [];
            this.state.activeShadowIndex = state.activeShadowIndex;
            this.render();
        }

        render() {
            if (!this.state.shadows) return;
            const { rgbToHex } = window.ContourTools;

            this.listContainer.innerHTML = '';
            
            this.state.shadows.forEach((shadow, index) => {
                const itemEl = document.createElement('div');
                itemEl.className = 'shadow-item stop-item'; // Reutilizamos estilos de stop-item
                itemEl.dataset.index = index;

                if (index === this.state.activeShadowIndex) {
                    itemEl.classList.add('active');
                }

                // Color Preview
                const colorPreview = document.createElement('div');
                colorPreview.className = 'shadow-color-preview stop-color-preview';
                colorPreview.style.backgroundColor = `rgba(${shadow.color.r}, ${shadow.color.g}, ${shadow.color.b}, ${shadow.color.a})`;
                colorPreview.dataset.index = index;

                // Contenedor de Inputs
                const inputsContainer = document.createElement('div');
                // --- CAMBIO AQUÍ ---
                // Se cambió 'gap: 4px' por 'justify-content: space-around' para distribuir los elementos.
                inputsContainer.style.cssText = 'display: flex; align-items: flex-end; justify-content: space-around; flex-grow: 1;';

                // Inputs para los valores (X, Y, Blur, Spread)
                const inputs = [
                    { id: 'offsetX', value: shadow.offsetX, label: 'X' },
                    { id: 'offsetY', value: shadow.offsetY, label: 'Y' },
                    { id: 'blur', value: shadow.blur, label: 'B' },
                    { id: 'spread', value: shadow.spread, label: 'S' }
                ];

                inputs.forEach(inputDef => {
                    const inputGroup = document.createElement('div');
                    inputGroup.className = 'input-group';
                    inputGroup.style.cssText = 'flex-direction: column; gap: 1px;';
                    
                    const label = document.createElement('label');
                    label.textContent = inputDef.label;
                    label.style.fontSize = '9px';
                    label.style.color = 'var(--text-secondary)';
                    
                    const input = document.createElement('input');
                    input.type = 'number';
                    input.value = inputDef.value;
                    input.dataset.index = index;
                    input.dataset.prop = inputDef.id;
                    input.style.textAlign = 'center';
                    input.style.width = '45px';

                    inputGroup.append(label, input);
                    inputsContainer.appendChild(inputGroup);
                });
                
                // Checkbox Inset
                const insetContainer = document.createElement('div');
                insetContainer.style.cssText = 'display: flex; flex-direction: column; align-items: center; justify-content: flex-end; padding-bottom: 2px;';
                const insetLabel = document.createElement('label');
                insetLabel.textContent = 'I';
                insetLabel.style.fontSize = '9px';
                insetLabel.style.color = 'var(--text-secondary)';

                const insetInput = document.createElement('input');
                insetInput.type = 'checkbox';
                insetInput.checked = shadow.inset;
                insetInput.dataset.index = index;
                insetInput.dataset.prop = 'inset';
                insetInput.style.width = 'auto';
                insetInput.style.margin = '2px 0';
                
                insetContainer.append(insetLabel, insetInput);
                inputsContainer.appendChild(insetContainer);

                // Botón de Eliminar
                const deleteBtn = document.createElement('button');
                deleteBtn.className = 'delete-shadow delete-stop';
                deleteBtn.innerHTML = '&times;';
                deleteBtn.title = 'Eliminar Sombra';
                deleteBtn.dataset.index = index;
                
                deleteBtn.style.visibility = this.state.shadows.length <= 1 ? 'hidden' : 'visible';

                itemEl.append(colorPreview, inputsContainer, deleteBtn);
                this.listContainer.appendChild(itemEl);
            });
        }

        _initEventListeners() {
            this.addShadowBtn.addEventListener('click', () => {
                this._dispatchEvent('shadowAction', { type: 'add' });
            });

            this.listContainer.addEventListener('click', e => {
                const item = e.target.closest('.shadow-item');
                if (!item) return;
                
                const index = parseInt(item.dataset.index, 10);

                if (e.target.classList.contains('delete-shadow')) {
                    if (this.state.shadows.length > 1) {
                        this._dispatchEvent('shadowAction', { type: 'delete', index });
                    }
                } else {
                    this._dispatchEvent('shadowAction', { type: 'select', index });
                }
            });

            this.listContainer.addEventListener('change', e => {
                const target = e.target;
                if (target.dataset.index && target.dataset.prop) {
                    const index = parseInt(target.dataset.index, 10);
                    const prop = target.dataset.prop;
                    let value;

                    if (prop === 'inset') {
                        value = target.checked;
                    } else if (target.type === 'number') {
                        value = parseInt(target.value, 10);
                    } else {
                        return;
                    }
                    
                    this._dispatchEvent('shadowAction', { type: 'changeValue', index, prop, value });
                }
            });
        }
        
        _dispatchEvent(eventName, detail) {
            const event = new CustomEvent(eventName, { detail, bubbles: true, cancelable: true });
            this.container.dispatchEvent(event);
        }
    }

    window.ContourTools.ShadowListManager = ShadowListManager;
})();