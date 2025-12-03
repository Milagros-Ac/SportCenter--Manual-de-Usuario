const Validators = {
    required: (value) => value !== null && value !== undefined && value.toString().trim() !== '',
    email: (value) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value),
    minLength: (value, min) => value.length >= min,
    isNumber: (value) => !isNaN(parseFloat(value)) && isFinite(value),

    validateForm: (formData, rules) => {
        const errors = {};
        let isValid = true;

        for (const field in rules) {
            const value = formData[field];
            const fieldRules = rules[field];

            for (const rule of fieldRules) {
                if (rule.type === 'required' && !Validators.required(value)) {
                    errors[field] = rule.message || 'Este campo es obligatorio';
                    isValid = false;
                    break;
                }
                if (rule.type === 'email' && !Validators.email(value)) {
                    errors[field] = rule.message || 'Email inválido';
                    isValid = false;
                    break;
                }
                // Add more validations as needed
            }
        }

        return { isValid, errors };
    }
};
