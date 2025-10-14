// tools/contour_app.js
(function() {
    'use strict';
    window.ContourTools = window.ContourTools || {};

    function _initializeManagers(dom) {
        const { ColorPicker, ContourSettingsManager, RadiusSettingsManager, ShadowListManager, ContourPreviewManager } = window.ContourTools;
        return {
            managers: {
                colorPicker: new ColorPicker(),
                settingsManager: new ContourSettingsManager(),
                radiusManager: new RadiusSettingsManager(),
                shadowManager: new ShadowListManager(dom.shadowList),
                previewManager: new ContourPreviewManager(dom.previewWrapper, dom.contourPreview, dom.previewOverlay),
            }
        };
    }

    const initialize = () => {
        const { generateContourStyle } = window.ContourTools;

        const dom = {
            contourGenerator: document.querySelector('.contour-generator'),
            previewWrapper: document.querySelector('.preview-wrapper'),
            contourPreview: document.getElementById('contour-preview'),
            previewOverlay: document.getElementById('contour-visualizer-overlay'),
            settingsContainer: document.getElementById('contour-settings'),
            colorControlGroup: document.querySelector('.color-control-group'),
            shadowList: document.getElementById('shadow-list'),
            superellipseSlider: document.getElementById('superellipse-slider'),
            simpleRadiusSlider: document.getElementById('simple-radius-slider'),
            superellipseValueDisplay: document.getElementById('superellipse-value'),
            simpleRadiusValueDisplay: document.getElementById('simple-radius-value'),
        };

        if (!dom.contourGenerator) {
            console.error("Error Crítico: El DOM no está listo...");
            return;
        }

        let state = {
            shapeType: 'rounded',
            rX: [70, 50, 50, 50],
            rY: [50, 50, 50, 50],
            borderWidth: 4,
            borderStyle: 'solid',
            borderColor: { r: 51, g: 51, b: 51, a: 1 },
            backgroundColor: { r: 131, g: 58, b: 180, a: 1 },
            shadows: [{ offsetX: 0, offsetY: 8, blur: 16, spread: -4, color: { r: 0, g: 0, b: 0, a: 0.25 }, inset: false }],
            activeColorType: 'background',
            activeShadowIndex: 0,
            superellipseValue: 1,
            simpleBorderRadius: 45,
        };

        const { managers } = _initializeManagers(dom);

        function updateUI() {
            if (!generateContourStyle) return;
            const style = generateContourStyle(state);
            const preview = dom.contourPreview;
            Object.assign(preview.style, {
                backgroundColor: style['background-color'],
                borderWidth: style['border-width'],
                borderStyle: style['border-style'],
                borderColor: style['border-color'],
                borderRadius: style['border-radius'],
                boxShadow: style['box-shadow'],
                clipPath: style['clip-path'],
                cornerShape: style['corner-shape'] || 'initial'
            });

            Object.values(managers).forEach(manager => manager.update(state));

            // Sincronizar sliders y displays de superellipse
            if (dom.superellipseSlider) dom.superellipseSlider.value = state.superellipseValue;
            if (dom.simpleRadiusSlider) dom.simpleRadiusSlider.value = state.simpleBorderRadius;
            if (dom.superellipseValueDisplay) dom.superellipseValueDisplay.textContent = state.superellipseValue.toFixed(1);
            if (dom.simpleRadiusValueDisplay) dom.simpleRadiusValueDisplay.textContent = state.simpleBorderRadius;
        }

        dom.settingsContainer.addEventListener('settingChange', e => {
            const { setting, value } = e.detail;
            if (state.hasOwnProperty(setting)) {
                state[setting] = value;
            } else if (setting === 'radius') {
                state.rX = value.rX;
                state.rY = value.rY;
            }
            updateUI();
        });

        dom.previewWrapper.addEventListener('previewInteraction', e => {
            const { type, value } = e.detail;

            if (type === 'radiusDrag') {
                state.rX = value.rX;
                state.rY = value.rY;
            } else if (type === 'superellipseDrag') {
                if (value.superellipseValue !== undefined) {
                    state.superellipseValue = value.superellipseValue;
                }
                if (value.simpleBorderRadius !== undefined) {
                    state.simpleBorderRadius = value.simpleBorderRadius;
                }
            }
            updateUI();
        });

        dom.contourGenerator.addEventListener('colorChange', e => {
            const newColor = e.detail.color;
            if (state.activeColorType === 'background') {
                state.backgroundColor = { ...newColor };
            } else if (state.activeColorType === 'border') {
                state.borderColor = { ...newColor };
            } else if (state.activeColorType === 'shadow' && state.shadows.length > 0) {
                state.shadows[state.activeShadowIndex].color = { ...newColor };
            }
            updateUI();
        });

        dom.colorControlGroup.addEventListener('click', e => {
            const type = e.target.dataset.colorType;
            if (type && type !== state.activeColorType) {
                state.activeColorType = type;
                if (type === 'shadow' && state.shadows.length === 0) {
                     state.shadows.push({ offsetX: 0, offsetY: 0, blur: 5, spread: 0, color: { r: 0, g: 0, b: 0, a: 0.5 }, inset: false });
                     state.activeShadowIndex = 0;
                }
                updateUI();
            }
        });

        dom.shadowList.addEventListener('shadowAction', e => {
            const { type, index, prop, value } = e.detail;

            switch(type) {
                case 'add':
                    state.shadows.push({ offsetX: 0, offsetY: 0, blur: 5, spread: 0, color: { r: 0, g: 0, b: 0, a: 0.5 }, inset: false });
                    state.activeShadowIndex = state.shadows.length - 1;
                    state.activeColorType = 'shadow';
                    break;
                case 'delete':
                    state.shadows.splice(index, 1);
                    state.activeShadowIndex = Math.max(0, index - 1);
                    break;
                case 'select':
                    state.activeShadowIndex = index;
                    state.activeColorType = 'shadow';
                    break;
                case 'changeValue':
                    state.shadows[index][prop] = (prop === 'inset' || prop === 'color') ? value : parseFloat(value);
                    break;
            }
            updateUI();
        });

        updateUI();
    };

    window.ContourTools.initializeApp = initialize;
})();