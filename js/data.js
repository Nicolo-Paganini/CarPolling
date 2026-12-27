export async function richiestaAPI(path, options = {}) {
    const risposta = await fetch('./api/' + path, {cache: 'no-store', ...options });

    if (risposta.status === 204) return null;

    const dati = await risposta.json();
    
    if (!risposta.ok) {
        const errore = new Error(dati.errore || 'Errore HTTP: ' + risposta.status);
        errore.status = risposta.status;
        throw errore;
    }
    return dati;
}

export function jsonOptions(method, dati) {
    return {
        method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(dati)
    };
}