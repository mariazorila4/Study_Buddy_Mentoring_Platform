import {describe, it, expect} from 'vitest';
import {mount} from '@vue/test-utils';
import {createVuetify} from 'vuetify';
import SubjectList from '../SubjectList.vue';
import SubjectCard from '../SubjectCard.vue';

describe('SubjectList', ()=>{
    it('shows one card per subject', ()=>{
        const subjects=[
            {id:'s1', name:'POO', year:2, semester:1,
                stats:{questions:2, materials:3}
            },
            {id:'s2', name:'Contabilitate', year:1, semester:1}
        ]

        const wrapper = mount(SubjectList, {
            props: {subjects},
            global: {
                plugins: [createVuetify()]
            }
        });

        expect(wrapper.findAllComponents(SubjectCard)).toHaveLength(subjects.length);
        expect(wrapper.text()).toContain('Anul I · Semestrul 1');
    });
});