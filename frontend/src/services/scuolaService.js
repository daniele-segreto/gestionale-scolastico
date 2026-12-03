import api from './api';

// Recupera l'intero insieme delle risorse scolastiche in parallelo
export async function fetchDatiGestionale() {
    const [
        studentiRes,
        docentiRes,
        corsiRes,
        lezioniRes,
        valutazioniRes,
        comunicazioniRes,
        ticketRes,
        impostazioniRes,
    ] = await Promise.all([
        api.get('/studenti'),
        api.get('/docenti'),
        api.get('/corsi'),
        api.get('/lezioni'),
        api.get('/valutazioni'),
        api.get('/comunicazioni'),
        api.get('/ticketSupporto'),
        api.get('/impostazioni'),
    ]);

    return {
        studenti: studentiRes.data,
        docenti: docentiRes.data,
        corsi: corsiRes.data,
        lezioni: lezioniRes.data,
        valutazioni: valutazioniRes.data,
        comunicazioni: comunicazioniRes.data,
        ticketSupporto: ticketRes.data,
        impostazioni: impostazioniRes.data,
    };
}

// Funzioni CRUD riutilizzabili per una collezione (es. 'studenti', 'docenti', 'corsi', ecc.)
export async function creaElemento(risorsa, payload) {
    const response = await api.post(`/${risorsa}`, payload);
    return response.data;
}

export async function aggiornaElemento(risorsa, id, payload) {
    const response = await api.patch(`/${risorsa}/${id}`, payload);
    return response.data;
}

export async function eliminaElemento(risorsa, id) {
    await api.delete(`/${risorsa}/${id}`);
    return id;
}

export async function aggiornaImpostazioni(payload) {
    const response = await api.patch('/impostazioni', payload);
    return response.data;
}