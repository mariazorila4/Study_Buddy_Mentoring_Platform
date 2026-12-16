import {describe, it, expect, vi, beforeEach} from 'vitest';
import {setActivePinia, createPinia} from 'pinia';
import {apiRequest} from '@/api/client';
import {useSubjectsStore} from '../subjects';

vi.mock('@/api/client');

describe('subjects store', ()=>{
    beforeEach(()=>{
        setActivePinia(createPinia());
        vi.mocked(apiRequest).mockReset();
    });

    it('fills subjects when the API answers', async()=>{
        const fakeSubjects = [
            {id:'s1', name:'POO', year:2, semester:1},
            {id:'s2', name:'Contabilitate', year:1, semester:1}
        ];

        vi.mocked(apiRequest).mockResolvedValue(fakeSubjects);

        const subjectsStore = useSubjectsStore();
        await subjectsStore.fetchSubjects(1);

        expect(apiRequest).toHaveBeenCalledWith('/subjects?year=1');
        expect(subjectsStore.subjects).toEqual(fakeSubjects);
        expect(subjectsStore.loading).toBe(false);
    });

    it('sets error when the API fails', async()=>{
        vi.mocked(apiRequest).mockRejectedValue(new Error('The server doesn\'t answer'));

        const subjectsStore = useSubjectsStore();
        await subjectsStore.fetchSubjects();

        expect(subjectsStore.error).toBe('The server doesn\'t answer');
        expect(subjectsStore.loading).toBe(false);
    });
});
