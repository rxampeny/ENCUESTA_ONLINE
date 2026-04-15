document.addEventListener('DOMContentLoaded', () => {
    const form = document.getElementById('surveyForm');
    const successMessage = document.getElementById('successMessage');
    const submitBtn = form.querySelector('.submit-btn');

    form.addEventListener('submit', (e) => {
        e.preventDefault();
        
        // Add loading state
        const originalText = submitBtn.innerHTML;
        submitBtn.innerHTML = '<span>Enviando...</span>';
        submitBtn.style.opacity = '0.8';
        submitBtn.disabled = true;

        // Collect data
        const formData = new FormData(form);
        const data = Object.fromEntries(formData.entries());
        
        // Log to console to show it works
        console.log('Datos de la encuesta enviados:', data);

        const payload = {
            records: [
                {
                    fields: {
                        "ID_ESTUDIANTE": data.id_estudiante,
                        "NIVEL_SATISFACCIÓN": parseInt(data.nivel_satisfaccion, 10),
                        "CLARIDAD_CONTENIDO": parseInt(data.claridad_contenido, 10),
                        "APLICABILIDAD_PRÁCTICA": parseInt(data.aplicabilidad_practica, 10),
                        "COMENTARIOS_ADICIONALES": data.comentarios_adicionales || ""
                    }
                }
            ]
        };

        // LLamada segura al Backend propio
        fetch('/api/encuesta', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(payload)
        })
        .then(response => {
            if (!response.ok) {
                throw new Error('Error al registrar en Airtable');
            }
            return response.json();
        })
        .then(responseData => {
            console.log('Registro exitoso en Airtable:', responseData);
            
            // Show success message
            successMessage.textContent = '¡Gracias por tus comentarios!';
            successMessage.classList.remove('hidden');
            successMessage.style.color = '#34d399';
            successMessage.style.backgroundColor = 'rgba(16, 185, 129, 0.2)';
            successMessage.style.borderColor = 'rgba(16, 185, 129, 0.3)';
            
            // Reset form
            form.reset();
        })
        .catch(error => {
            console.error('Error enviando datos:', error);
            
            // Show error message
            successMessage.textContent = 'Hubo un error al enviar. Inténtalo de nuevo.';
            successMessage.classList.remove('hidden');
            successMessage.style.color = '#ef4444';
            successMessage.style.backgroundColor = 'rgba(239, 68, 68, 0.2)';
            successMessage.style.borderColor = 'rgba(239, 68, 68, 0.3)';
        })
        .finally(() => {
            // Revert button
            submitBtn.innerHTML = originalText;
            submitBtn.style.opacity = '1';
            submitBtn.disabled = false;

            // Hide message after 5 seconds
            setTimeout(() => {
                successMessage.classList.add('hidden');
                
                // Remove custom style after fade out
                setTimeout(() => {
                    successMessage.style = '';
                }, 400);
            }, 5000);
        });
    });

    // Add subtle animation to text inputs on focus
    const inputs = document.querySelectorAll('input[type="text"], textarea');
    inputs.forEach(input => {
        input.addEventListener('focus', () => {
            input.parentElement.style.transform = 'translateY(-2px)';
            input.parentElement.style.transition = 'transform 0.3s ease';
        });
        
        input.addEventListener('blur', () => {
            input.parentElement.style.transform = 'translateY(0)';
        });
    });
});
