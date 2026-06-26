import { useState, useCallback } from 'react'
import { api, errMsg } from '../lib/api'
import { useNotify } from '../context/NotifyContext'
import { useConfirm } from '../context/ConfirmContext'

/**
 * useCrud — รวม pattern หน้า CRUD (list + modal + form + save + delete)
 *   const c = useCrud('/evaluations', { title: '', start_date: '' })
 *   c.load()                          // โหลดรายการ → c.items (รับ query เช่น c.load('?period_id=1'))
 *   c.openCreate({ preset })          // เปิด modal โหมดสร้าง
 *   c.openEdit(row)                   // เปิด modal โหมดแก้ไข
 *   c.setField('title', v)            // แก้ค่าใน form
 *   await c.save()                    // POST/PUT + toast + reload (คืน true ถ้าสำเร็จ)
 *   await c.remove(id, { message })   // ถามยืนยัน → DELETE + toast + reload
 */
export const useCrud = (endpoint, blankForm = {}, options = {}) => {
  const idKey = options.idKey || 'id'
  const notify = useNotify()
  const confirm = useConfirm()

  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(false)
  const [saving, setSaving] = useState(false)
  const [open, setOpen] = useState(false)
  const [editId, setEditId] = useState(null)
  const [form, setForm] = useState({ ...blankForm })
  const isEdit = editId !== null

  const load = useCallback(async (params = '') => {
    setLoading(true)
    try {
      const { data } = await api.get(endpoint + params)
      setItems(data.data || [])
    } catch (e) {
      notify.error(errMsg(e, 'โหลดข้อมูลไม่สำเร็จ'))
    } finally {
      setLoading(false)
    }
  }, [endpoint, notify])

  const openCreate = (preset = {}) => { setEditId(null); setForm({ ...blankForm, ...preset }); setOpen(true) }
  const openEdit = (row) => { setEditId(row[idKey]); setForm({ ...blankForm, ...row }); setOpen(true) }
  const close = () => setOpen(false)
  const setField = (key, val) => setForm((f) => ({ ...f, [key]: val }))

  const save = useCallback(async (payload = null) => {
    setSaving(true)
    try {
      const body = payload || form
      if (isEdit) await api.put(`${endpoint}/${editId}`, body)
      else await api.post(endpoint, body)
      notify.success(isEdit ? 'แก้ไขสำเร็จ' : 'บันทึกสำเร็จ')
      setOpen(false)
      await load()
      return true
    } catch (e) {
      notify.error(errMsg(e))
      return false
    } finally {
      setSaving(false)
    }
  }, [endpoint, editId, isEdit, form, notify, load])

  const remove = useCallback(async (id, opts = {}) => {
    const okConfirm = await confirm({
      title: opts.title || 'ยืนยันการลบ',
      message: opts.message || 'ต้องการลบรายการนี้หรือไม่? การลบไม่สามารถย้อนกลับได้',
      confirmText: 'ลบ', danger: true
    })
    if (!okConfirm) return false
    try {
      await api.delete(`${endpoint}/${id}`)
      notify.success('ลบสำเร็จ')
      await load()
      return true
    } catch (e) {
      notify.error(errMsg(e, 'ลบไม่สำเร็จ'))
      return false
    }
  }, [endpoint, confirm, notify, load])

  return { items, setItems, loading, saving, open, editId, isEdit, form, setForm, setField, load, openCreate, openEdit, close, save, remove }
}
