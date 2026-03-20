import { create } from 'zustand'

const QUY_TRINH_LABELS = {
  COM_MU_NUOC: 'Cốm từ mủ nước',
  MU_TO:       'Mủ tờ (RSS)',
  MU_LY_TAM:  'Mủ ly tâm',
}

export const QUY_TRINH_OPTIONS = Object.entries(QUY_TRINH_LABELS).map(([v, l]) => ({ v, l }))

export const getQuyTrinhLabel = (qt) => QUY_TRINH_LABELS[qt] || qt || '—'

export const useVuSanXuatStore = create((set) => ({
  activeSeason:      null,
  selectedQuyTrinh:  sessionStorage.getItem('selected_quy_trinh') || null,

  setActiveSeason: (season) => set({ activeSeason: season }),

  setQuyTrinh: (qt) => {
    if (qt) sessionStorage.setItem('selected_quy_trinh', qt)
    else sessionStorage.removeItem('selected_quy_trinh')
    set({ selectedQuyTrinh: qt })
  },

  loadActiveSeason: async () => {
    try {
      const { vuSanXuatApi } = await import('../api')
      const { data } = await vuSanXuatApi.active()
      set({ activeSeason: data || null })
    } catch {
      set({ activeSeason: null })
    }
  },
}))
