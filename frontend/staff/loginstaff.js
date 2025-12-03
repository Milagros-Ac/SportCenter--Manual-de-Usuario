document.addEventListener('DOMContentLoaded', () => {
    const loginForm = document.querySelector('form');

    if (loginForm) {
        loginForm.addEventListener('submit', async (e) => {
            e.preventDefault();

            const email = document.getElementById('email').value.trim();
            const password = document.getElementById('password').value;

            if (!email || !password) {
                alert('Por favor complete todos los campos');
                return;
            }

            try {
                const res = await fetch('http://localhost:3000/api/auth/staff/login', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ email, password })
                });

                const data = await res.json();

                if (!res.ok) {
                    throw new Error(data.message || 'Error en el login');
                }

                // Guardar datos en localStorage
                localStorage.setItem('staffToken', data.token);
                localStorage.setItem('staffUser', JSON.stringify(data.user));

                // Redireccionar al dashboard
                window.location.href = './dashboardstaff.html';

            } catch (error) {
                console.error(error);
                alert(error.message || 'Error de conexión con el servidor');
            }
        });
    }
});
