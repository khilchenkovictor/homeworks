export function validateForm(data) { 
    const { name, email } = data; 
    if (typeof name !== 'string' || typeof email !== 'string') 
        return { valid: false }; 
    const n = name.trim(); 
    const e = email.trim(); 
    if (!n || !e) 
        return { valid: false }; 
        return { valid: true, name: n, email: e }; }