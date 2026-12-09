import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { toast } from 'sonner'
import { createCourse, getCourseCategories } from '../services/course.service.js'
import { createSection } from '../services/section.service.js'
import { createLesson } from '../services/lesson.service.js'

const inputClass = 'mt-1 block w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 font-normal focus:border-blue-800'
const panelClass = 'space-y-4 rounded-xl border border-zinc-200 bg-white p-5'
const defaultImage = 'https://upload.wikimedia.org/wikipedia/commons/7/72/Information-technology.jpg'
const newSection = () => ({ id: crypto.randomUUID(), title: '', lessonText: '' })

export default function CreateCoursePage() {
  const navigate = useNavigate()
  const [categories, setCategories] = useState(null)
  const [sections, setSections] = useState(() => [newSection()])
  const [saving, setSaving] = useState(false)
  const [courseId, setCourseId] = useState(null)
  const progress = useRef({ sectionIndex: 0, sectionId: null, lessonIndex: 0 })
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    async function loadCategories() {
      try {
        const rows = await getCourseCategories()
        if (active) setCategories(rows)
      } catch {
        if (active) {
          const msg = 'Không tải được danh mục. Vui lòng tải lại trang.'
          setError(msg)
          toast.error(msg)
        }
      }
    }
    loadCategories()
    return () => { active = false; }
  }, [])

  function updateSection(id, field, value) {
    setSections((items) => items.map((item) => item.id === id ? { ...item, [field]: value } : item))
  }

  async function submit(event) {
    event.preventDefault()
    if (saving) return
    const fields = new FormData(event.currentTarget)
    const title = fields.get('title').trim()
    const outline = sections.map((section) => ({
      title: section.title.trim(),
      lessons: section.lessonText.split(/\r?\n/).map((line) => line.trim()).filter(Boolean).map((title) => ({ title })),
    }))
    if (!title || outline.some((section) => !section.title || !section.lessons.length)) {
      const msg = 'Hãy nhập tên khóa học, tên mỗi chương và ít nhất một bài học trong mỗi chương.'
      setError(msg)
      toast.warning(msg)
      return
    }
    if (outline.some((section) => section.lessons.some((lesson) => lesson.title.length > 200))) {
      const msg = 'Tên mỗi bài học được dài tối đa 200 ký tự.'
      setError(msg)
      toast.warning(msg)
      return
    }
    setError('')
    setSaving(true)
    try {
      let id = courseId
      if (!id) {
        const response = await createCourse({
          title, category_id: Number(fields.get('category')), price: Number(fields.get('price')),
          description: fields.get('description').trim(), thumbnail_url: fields.get('image').trim() || defaultImage,
        })
        id = response.data.data.insertId
        setCourseId(id)
      }
      const saved = progress.current
      while (saved.sectionIndex < outline.length) {
        const section = outline[saved.sectionIndex]
        if (!saved.sectionId) {
          const response = await createSection(id, section.title)
          saved.sectionId = response.data.data.insertId
        }
        while (saved.lessonIndex < section.lessons.length) {
          await createLesson(saved.sectionId, section.lessons[saved.lessonIndex].title)
          saved.lessonIndex++
        }
        saved.sectionIndex++
        saved.sectionId = null
        saved.lessonIndex = 0
      }
      toast.success('Đã gửi khóa học để chờ duyệt!')
      navigate('/published-courses', { replace: true })
    } catch (err) {
      const msg = err.response?.data?.message || 'Không thể đăng khóa học. Vui lòng thử lại.'
      setError(msg)
      toast.error(msg)
      setSaving(false)
    }
  }

  return (
    <section className="mx-auto max-w-3xl space-y-5">
      <Link className="text-sm text-blue-900 hover:underline" to="/published-courses">← Khóa học tôi đăng bán</Link>
      <h1 className="text-3xl font-bold">Đăng khóa học mới</h1>
      <form onSubmit={submit}>
        <fieldset disabled={saving} className="space-y-5 text-sm font-medium">
          <fieldset aria-readonly={!!courseId} inert={courseId ? true : undefined} className="space-y-5">
          <div className={panelClass}>
            <h2 className="text-lg font-bold">Thông tin khóa học</h2>
            <label className="block">Tên khóa học<input name="title" required maxLength={255} className={inputClass} /></label>
            <div className="grid gap-4 sm:grid-cols-2">
              <label>Danh mục
                <select name="category" required defaultValue="" className={inputClass}>
                  <option value="" disabled>{categories === null ? 'Đang tải danh mục…' : categories.length ? 'Chọn danh mục' : 'Chưa có danh mục'}</option>
                  {categories?.map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}
                </select>
              </label>
              <label>Giá (đồng)<input type="number" name="price" required min="0" max="99999999.99" step="0.01" defaultValue="0" className={inputClass} /></label>
            </div>
            <label className="block">Mô tả<textarea name="description" rows={3} className={inputClass} /></label>
            <label className="block">Link ảnh bìa (tùy chọn)<input type="url" name="image" maxLength={255} placeholder="Để trống để dùng ảnh mặc định" className={inputClass} /></label>
          </div>
          <div className={panelClass}>
            <h2 className="text-lg font-bold">Chương và bài học</h2>
            {sections.map((section, index) => (
              <div key={section.id} className="space-y-3 border-t border-zinc-200 pt-4">
                <div className="flex items-center justify-between">
                  <h3 className="font-bold">Chương {index + 1}</h3>
                  {sections.length > 1 && <button type="button" className="text-red-700" onClick={() => setSections((items) => items.filter((item) => item.id !== section.id))}>Bỏ chương</button>}
                </div>
                <label className="block">Tên chương<input required maxLength={200} value={section.title} onChange={(e) => updateSection(section.id, 'title', e.target.value)} className={inputClass} /></label>
                <label className="block">Tên bài học (mỗi dòng một bài)<textarea required rows={3} value={section.lessonText} onChange={(e) => updateSection(section.id, 'lessonText', e.target.value)} className={inputClass} /></label>
              </div>
            ))}
            <button type="button" className="rounded-lg border border-blue-900 px-4 py-2 text-blue-900" onClick={() => setSections([...sections, newSection()])}>Thêm chương</button>
          </div>
          </fieldset>
          {error && <p role="alert" className="text-red-700">{error} {courseId && 'Khóa học đã được tạo. Bấm tiếp tục để gửi phần còn lại.'}</p>}
          <button disabled={saving || !categories?.length} className="rounded-lg bg-blue-900 px-5 py-2.5 text-white disabled:opacity-50">
            {saving ? 'Đang gửi…' : courseId ? 'Tiếp tục gửi bài học' : 'Gửi khóa học để duyệt'}
          </button>
        </fieldset>
      </form>
    </section>
  )
}
