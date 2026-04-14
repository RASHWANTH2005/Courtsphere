import api from '../../api/axios';

export const getLawyers = async () => {
    return api.get('/users?role=LAWYER');
};

export const requestLawyer = async (data) => {
    return api.post('/lawyer-requests', data);
};
