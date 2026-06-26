import { useEffect, useState, useCallback } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { api, errMsg } from '../../lib/api'
import { useNotify } from '../../context/NotifyContext'
import { useConfirm } from '../../context/ConfirmContext'
import { parseScoreLevels, DEFAULT_SCORE_LEVELS } from '../../lib/format'
import Button from '../../components/ui/Button'
import Input from '../../components/ui/Input'
import Textarea from '../../components/ui/Textarea'
import Select from '../../components/ui/Select'
import Modal from '../../components/ui/Modal'
import Card, { CardBody } from '../../components/ui/Card'
import Chip from '../../components/ui/Chip'
import Icon from '../../components/icons/Icon'
import { Loading } from '../../components/ui/Spinner'
import EmptyState from '../../components/ui/EmptyState'

const EVIDENCE = [{ value: 'file', label: 'ไฟล์แนบ' }, { value: 'url', label: 'ลิงก์ URL' }, { value: 'both', label: 'ไฟล์ หรือ URL' }]
const SCORE_TYPE = [{ value: 'scale', label: 'สเกล 1-4' }, { value: 'boolean', label: 'มี / ไม่มี' }]
const BLANK_TOPIC = { title: '', description: '' }
const BLANK_IND = { name: '', description: '', weight: 1, evidence_type: 'both', score_type: 'scale', score_levels: DEFAULT_SCORE_LEVELS }

export default function IndicatorManageView() {
  const { periodId } = useParams()
  const nav = useNavigate()
  const notify = useNotify()
  const confirm = useConfirm()
  const [period, setPeriod] = useState(null)
  const [topics, setTopics] = useState([])
  const [indByTopic, setIndByTopic] = useState({})
  const [expanded, setExpanded] = useState({})
  const [loading, setLoading] = useState(true)

  // topic modal
  const [tOpen, setTOpen] = useState(false)
  const [tForm, setTForm] = useState(BLANK_TOPIC)
  const [tEdit, setTEdit] = useState(null)
  // indicator modal
  const [iOpen, setIOpen] = useState(false)
  const [iForm, setIForm] = useState(BLANK_IND)
  const [iEdit, setIEdit] = useState(null)
  const [iTopicId, setITopicId] = useState(null)
  const [saving, setSaving] = useState(false)

  const loadIndicators = useCallback(async (topicId) => {
    try { const { data } = await api.get(`/topics/${topicId}/indicators`); setIndByTopic((m) => ({ ...m, [topicId]: data.data })) }
    catch { /* ignore */ }
  }, [])

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const [pRes, tRes] = await Promise.all([api.get(`/evaluations/${periodId}`), api.get(`/evaluations/${periodId}/topics`)])
      setPeriod(pRes.data.data)
      setTopics(tRes.data.data)
      await Promise.all(tRes.data.data.map((t) => loadIndicators(t.id)))
      setExpanded(Object.fromEntries(tRes.data.data.map((t) => [t.id, true])))
    } catch (e) { notify.error(errMsg(e)) } finally { setLoading(false) }
  }, [periodId, loadIndicators, notify])

  useEffect(() => { load() }, [load])

  // ---- topic actions ----
  const openCreateTopic = () => { setTEdit(null); setTForm(BLANK_TOPIC); setTOpen(true) }
  const openEditTopic = (t) => { setTEdit(t.id); setTForm({ title: t.title, description: t.description || '' }); setTOpen(true) }
  const saveTopic = async () => {
    if (!tForm.title) { notify.error('กรุณากรอกชื่อหัวข้อ'); return }
    setSaving(true)
    try {
      if (tEdit) await api.put(`/topics/${tEdit}`, tForm)
      else await api.post(`/evaluations/${periodId}/topics`, tForm)
      notify.success(tEdit ? 'แก้ไขหัวข้อสำเร็จ' : 'เพิ่มหัวข้อสำเร็จ')
      setTOpen(false); load()
    } catch (e) { notify.error(errMsg(e)) } finally { setSaving(false) }
  }
  const removeTopic = async (t) => {
    if (!(await confirm({ title: 'ลบหัวข้อ', message: `ลบหัวข้อ "${t.title}"? ตัวชี้วัดในหัวข้อนี้จะถูกลบด้วย`, confirmText: 'ลบ', danger: true }))) return
    try { await api.delete(`/topics/${t.id}`); notify.success('ลบหัวข้อสำเร็จ'); load() }
    catch (e) { notify.error(errMsg(e)) }
  }

  // ---- indicator actions ----
  const openCreateInd = (topicId) => { setIEdit(null); setITopicId(topicId); setIForm(BLANK_IND); setIOpen(true) }
  const openEditInd = (ind) => {
    setIEdit(ind.id); setITopicId(ind.topic_id)
    setIForm({ name: ind.name, description: ind.description || '', weight: ind.weight, evidence_type: ind.evidence_type, score_type: ind.score_type, score_levels: parseScoreLevels(ind.score_levels) })
    setIOpen(true)
  }
  const saveInd = async () => {
    if (!iForm.name) { notify.error('กรุณากรอกชื่อตัวชี้วัด'); return }
    setSaving(true)
    const payload = { ...iForm, weight: Number(iForm.weight) || 1, score_levels: iForm.score_type === 'scale' ? JSON.stringify(iForm.score_levels) : null }
    try {
      if (iEdit) await api.put(`/indicators/${iEdit}`, payload)
      else await api.post(`/topics/${iTopicId}/indicators`, payload)
      notify.success(iEdit ? 'แก้ไขตัวชี้วัดสำเร็จ' : 'เพิ่มตัวชี้วัดสำเร็จ')
      setIOpen(false); loadIndicators(iTopicId)
    } catch (e) { notify.error(errMsg(e)) } finally { setSaving(false) }
  }
  const removeInd = async (ind) => {
    if (!(await confirm({ title: 'ลบตัวชี้วัด', message: `ลบตัวชี้วัด "${ind.name}"?`, confirmText: 'ลบ', danger: true }))) return
    try { await api.delete(`/indicators/${ind.id}`); notify.success('ลบตัวชี้วัดสำเร็จ'); loadIndicators(ind.topic_id) }
    catch (e) { notify.error(errMsg(e)) }
  }

  const setLevel = (i, v) => setIForm((f) => { const arr = [...f.score_levels]; arr[i] = v; return { ...f, score_levels: arr } })

  if (loading) return <div className="page"><Loading /></div>

  return (
    <div className="page">
      <div className="page-head">
        <div className="flex center gap-12">
          <Button variant="ghost" icon="arrow-left" onClick={() => nav('/hr/evaluations')} title="กลับ" />
          <div>
            <h1 className="page-title">หัวข้อและตัวชี้วัด</h1>
            <div className="page-sub">{period?.title}</div>
          </div>
        </div>
        <Button icon="plus" onClick={openCreateTopic}>เพิ่มหัวข้อ</Button>
      </div>

      {topics.length === 0 ? (
        <Card><CardBody><EmptyState icon="clipboard" title="ยังไม่มีหัวข้อการประเมิน" subtitle="เริ่มต้นด้วยการเพิ่มหัวข้อแรก"><Button icon="plus" onClick={openCreateTopic}>เพิ่มหัวข้อ</Button></EmptyState></CardBody></Card>
      ) : (
        <div className="col gap-16">
          {topics.map((t, ti) => {
            const inds = indByTopic[t.id] || []
            const isOpen = expanded[t.id]
            return (
              <Card key={t.id}>
                <div className="card-header" style={{ cursor: 'pointer' }} onClick={() => setExpanded((e) => ({ ...e, [t.id]: !e[t.id] }))}>
                  <div className="flex center gap-12" style={{ minWidth: 0 }}>
                    <div className="stat-icon" style={{ width: 38, height: 38, background: 'color-mix(in srgb, var(--primary) 16%, transparent)', color: 'var(--primary)' }}>{ti + 1}</div>
                    <div style={{ minWidth: 0 }}>
                      <div className="card-title">{t.title}</div>
                      {t.description && <div className="faint" style={{ fontSize: 12.5 }}>{t.description}</div>}
                    </div>
                    <Chip color="grey">{inds.length} ตัวชี้วัด</Chip>
                  </div>
                  <div className="flex gap-8" onClick={(e) => e.stopPropagation()}>
                    <Button size="sm" variant="ghost" icon="pencil" onClick={() => openEditTopic(t)} title="แก้ไขหัวข้อ" />
                    <Button size="sm" variant="danger" icon="trash" onClick={() => removeTopic(t)} title="ลบหัวข้อ" />
                    <Button size="sm" variant="ghost" icon={isOpen ? 'chevron-up' : 'chevron-down'} onClick={() => setExpanded((e) => ({ ...e, [t.id]: !e[t.id] }))} />
                  </div>
                </div>
                {isOpen && (
                  <CardBody>
                    {inds.length === 0 ? <div className="muted text-center mb-16">ยังไม่มีตัวชี้วัดในหัวข้อนี้</div> : (
                      <div className="col gap-8 mb-16">
                        {inds.map((ind) => (
                          <div key={ind.id} className="flex between center" style={{ padding: '11px 14px', border: '1px solid var(--border)', borderRadius: 'var(--radius-sm)' }}>
                            <div style={{ minWidth: 0 }}>
                              <div className="flex center gap-8 wrap">
                                <span style={{ fontWeight: 600 }}>{ind.name}</span>
                                <Chip color="primary">น้ำหนัก {ind.weight}</Chip>
                                <Chip color={ind.score_type === 'scale' ? 'secondary' : 'accent'}>{ind.score_type === 'scale' ? 'สเกล 1-4' : 'มี/ไม่มี'}</Chip>
                              </div>
                              {ind.description && <div className="faint" style={{ fontSize: 12.5, marginTop: 2 }}>{ind.description}</div>}
                            </div>
                            <div className="flex gap-8">
                              <Button size="sm" variant="ghost" icon="pencil" onClick={() => openEditInd(ind)} title="แก้ไข" />
                              <Button size="sm" variant="danger" icon="trash" onClick={() => removeInd(ind)} title="ลบ" />
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                    <Button variant="soft" size="sm" icon="plus" onClick={() => openCreateInd(t.id)}>เพิ่มตัวชี้วัด</Button>
                  </CardBody>
                )}
              </Card>
            )
          })}
        </div>
      )}

      {/* Topic modal */}
      <Modal open={tOpen} title={tEdit ? 'แก้ไขหัวข้อ' : 'เพิ่มหัวข้อ'} onClose={() => setTOpen(false)}
        footer={<><Button variant="ghost" onClick={() => setTOpen(false)}>ยกเลิก</Button><Button icon="save" loading={saving} onClick={saveTopic}>บันทึก</Button></>}>
        <Input label="ชื่อหัวข้อ" value={tForm.title} onChange={(v) => setTForm((f) => ({ ...f, title: v }))} required />
        <Textarea label="รายละเอียด" value={tForm.description} onChange={(v) => setTForm((f) => ({ ...f, description: v }))} />
      </Modal>

      {/* Indicator modal */}
      <Modal open={iOpen} title={iEdit ? 'แก้ไขตัวชี้วัด' : 'เพิ่มตัวชี้วัด'} onClose={() => setIOpen(false)} size="lg"
        footer={<><Button variant="ghost" onClick={() => setIOpen(false)}>ยกเลิก</Button><Button icon="save" loading={saving} onClick={saveInd}>บันทึก</Button></>}>
        <Input label="ชื่อตัวชี้วัด" value={iForm.name} onChange={(v) => setIForm((f) => ({ ...f, name: v }))} required />
        <Textarea label="รายละเอียด" value={iForm.description} onChange={(v) => setIForm((f) => ({ ...f, description: v }))} />
        <div className="grid grid-3">
          <Input label="น้ำหนักคะแนน" type="number" step="0.5" min="0" value={iForm.weight} onChange={(v) => setIForm((f) => ({ ...f, weight: v }))} />
          <Select label="ประเภทหลักฐาน" value={iForm.evidence_type} onChange={(v) => setIForm((f) => ({ ...f, evidence_type: v }))} options={EVIDENCE} />
          <Select label="รูปแบบคะแนน" value={iForm.score_type} onChange={(v) => setIForm((f) => ({ ...f, score_type: v }))} options={SCORE_TYPE} />
        </div>
        {iForm.score_type === 'scale' && (
          <div className="mt-8">
            <label className="field-label mb-8" style={{ display: 'block' }}>คำอธิบายระดับคะแนน 1-4 (แก้ไขได้)</label>
            <div className="col gap-8">
              {iForm.score_levels.map((lv, i) => (
                <div key={i} className="flex center gap-8">
                  <span className="score-num">{i + 1}</span>
                  <input className="input" value={lv} onChange={(e) => setLevel(i, e.target.value)} />
                </div>
              ))}
            </div>
          </div>
        )}
      </Modal>
    </div>
  )
}
