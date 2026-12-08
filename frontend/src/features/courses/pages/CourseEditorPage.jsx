import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { toast } from 'sonner'
import { getCourseCategories, getEditableCourse, updateCourse } from '../services/course.service.js'
import ErrorPage from '../../../pages/ErrorPage.jsx'

const inputClass = 'mt-1 block w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 font-normal focus:border-blue-800'

function changedTitles(items, fields, prefix) {
  return items.map(({ id, title }) => ({
    id, title, nextTitle: fields.get(`${prefix}-${id}`).trim(),
  })).filter(({ title, nextTitle }) => title !== nextTitle)
    .map(({ id, nextTitle }) => ({ id, title: nextTitle }))
}

function CourseEditor({ courseId }) {
  const navigate = useNavigate()
  const [course, setCourse] = useState(null)
  const [categories, setCategories] = useState([])
  const [loadError, setLoadError] = useState(null)
  const [reloadCount, setReloadCount] = useState(0)
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    const controller = new AbortController()
    async function loadEditor() {
      try {
        const data = await getEditableCourse(courseId, controller.signal)
        const options = await getCourseCategories(controller.signal)
        if (controller.signal.aborted) return
        setCategories(options)
        setCourse(data)
      } catch (err) {
        if (!controller.signal.aborted) setLoadError(err)
      }
    }
    loadEditor()
    return () => controller.abort()
  }, [courseId, reloadCount])

  async function submit(event) {
    event.preventDefault()
    if (saving) return
    const fields = new FormData(event.currentTarget)
    const values = {
      title: fields.get('title').trim(),
      price: Number(fields.get('price')),
      category_id: Number(fields.get('category_id')),
      description: fields.get('description').trim(),
      thumbnail_url: fields.get('thumbnail_url').trim(),
    }
    const changes = {}
    for (const [field, value] of Object.entries(values)) {
      const original = field === 'price' ? Number(course.price) : course[field] ?? ''
      if (value !== original) changes[field] = value
    }
    const sections = changedTitles(course.sections, fields, 'section')
    const lessons = changedTitles(course.sections.flatMap((s) => s.lessons), fields, 'lesson')
    if (!values.title || [...sections, ...lessons].some((item) => !item.title)) {
      const msg = 'Vui lòng nhập đầy đủ tên khóa học, chương và bài học.'
      setError(msg)
      toast.warning(msg)
      return
    }
    if (sections.length) changes.sectionTitles = sections
    if (lessons.length) changes.lessonTitles = lessons
    setSaving(true)
    setError('')
    try {
      if (Object.keys(changes).length) {
        await updateCourse(courseId, changes)
        toast.success('Cập nhật khóa học thành công!')
      } else {
        toast.warning('Chưa có thay đổi nào để lưu.')
      }
      navigate('/published-courses', { replace: true })
    } catch (err) {
      const msg = err.response?.data?.message || 'Không lưu được thay đổi. Vui lòng thử lại.'
      setError(msg)
      toast.error(msg)
      setSaving(false)
    }
  }

  if (loadError) {
    const status = loadError.response?.status
    if (status === 400 || status === 404) {
      return (
        <ErrorPage
          type="course-not-found"
          primaryAction={{ label: 'Khóa học tôi đăng bán', to: '/published-courses' }}
        />
      )
    }
    if (status === 401) {
      return <ErrorPage type="unauthorized" />
    }
    if (status === 403) {
      return (
        <ErrorPage
          type="forbidden"
          description={loadError.response?.data?.message || 'Bạn không có quyền chỉnh sửa khóa học này.'}
          primaryAction={{ label: 'Khóa học tôi đăng bán', to: '/published-courses' }}
        />
      )
    }
    return (
      <ErrorPage
        error={loadError}
        title="Không tải được khóa học"
        onRetry={() => {
          setLoadError(null)
          setReloadCount((count) => count + 1)
        }}
        primaryAction={{ label: 'Khóa học tôi đăng bán', to: '/published-courses' }}
      />
    )
  }

  return (
    <section className="mx-auto max-w-3xl space-y-5">
      <Link to="/published-courses" className="text-sm text-blue-900 hover:underline">← Khóa học tôi đăng bán</Link>
      <h1 className="text-3xl font-bold">Chỉnh sửa khóa học</h1>
      {!course && <p role="status">Đang tải khóa học…</p>}
      {course && <form onSubmit={submit}>
        <fieldset disabled={saving} className="space-y-5 text-sm font-medium">
          <div className="space-y-4 rounded-xl border border-zinc-200 bg-white p-5">
            <label className="block">Tên khóa học<input name="title" required maxLength={255} defaultValue={course.title} className={inputClass} /></label>
            <div className="grid gap-4 sm:grid-cols-2">
              <label>Danh mục<select name="category_id" defaultValue={course.category_id} required className={inputClass}>
                {categories.map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}
              </select></label>
              <label>Giá (đồng)<input name="price" type="number" min="0" max="99999999.99" step="0.01" required defaultValue={course.price ?? 0} className={inputClass} /></label>
            </div>
            <label className="block">Mô tả<textarea name="description" rows={4} defaultValue={course.description} className={inputClass} /></label>
            <label className="block">Link ảnh bìa<input name="thumbnail_url" maxLength={255} defaultValue={course.thumbnail_url} className={inputClass} /></label>
          </div>
          {course.sections.map((section, index) => (
            <details key={section.id} className="space-y-3 rounded-xl border border-zinc-200 bg-white p-5">
              <summary className="cursor-pointer font-semibold">Chương {index + 1} · {section.title}</summary>
              <label className="block">Tên chương<input name={`section-${section.id}`} defaultValue={section.title} maxLength={200} className={inputClass} /></label>
              {section.lessons.map((lesson, position) => (
                <label key={lesson.id} className="block">Bài {position + 1}<input name={`lesson-${lesson.id}`} defaultValue={lesson.title} maxLength={200} className={inputClass} /></label>
              ))}
            </details>
          ))}
          <button className="rounded-lg bg-blue-900 px-5 py-2.5 text-white disabled:opacity-50">{saving ? 'Đang lưu…' : 'Lưu thay đổi'}</button>
        </fieldset>
      </form>}
      {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
    </section>
  )
}

export default function CourseEditorPage() {
  const { courseId } = useParams()
  return <CourseEditor key={courseId} courseId={courseId} />
}
