import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { toast } from 'sonner'
import { createCourse, getCourseCategories } from '../services/course.service.js'

const inputClass = 'mt-1 block w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 font-normal focus:border-blue-800'
const panelClass = 'space-y-4 rounded-xl border border-zinc-200 bg-white p-5'
const defaultImage = 'https://upload.wikimedia.org/wikipedia/commons/7/72/Information-technology.jpg'

export default function CreateCoursePage() {
  const navigate = useNavigate()
  const [categories, setCategories] = useState(null)
  const [saving, setSaving] = useState(false)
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

  async function submit(event) {
    event.preventDefault()
    if (saving) return
    const fields = new FormData(event.currentTarget)
    const title = fields.get('title').trim()
    if (!title) {
      const msg = 'Hãy nhập tên khóa học.'
      setError(msg)
      toast.warning(msg)
      return
    }
    setError('')
    setSaving(true)
    try {
      await createCourse({
        title,
        category_id: Number(fields.get('category')),
        price: Number(fields.get('price')),
        description: fields.get('description').trim(),
        thumbnail_url: fields.get('image').trim() || defaultImage,
      })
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
            <div className="space-y-2 border-t border-zinc-200 pt-4">
              <label className="block">
                File nội dung chương & bài học (.txt)
                <input
                  type="file"
                  name="outlineFile"
                  accept=".txt"
                  className={`${inputClass} cursor-pointer file:mr-3 file:rounded-md file:border-0 file:bg-blue-50 file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-blue-900 hover:file:bg-blue-100`}
                />
              </label>
              <div className="rounded-lg bg-zinc-50 px-3 py-2 text-xs font-normal text-zinc-600">
                <p className="font-medium text-zinc-700">Định dạng mẫu:</p>
                <pre className="mt-1 whitespace-pre-wrap font-mono text-zinc-600">{`Chương 1: Làm quen NodeJS\n-Bài 1: NodeJS là gì ?`}</pre>
              </div>
            </div>
            <div className="space-y-2 border-t border-zinc-200 pt-4">
              <label className="block">
                File nén chứa video bài học (.zip)
                <input
                  type="file"
                  name="videoZip"
                  accept=".zip"
                  className={`${inputClass} cursor-pointer file:mr-3 file:rounded-md file:border-0 file:bg-blue-50 file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-blue-900 hover:file:bg-blue-100`}
                />
              </label>
              <p className="text-xs font-normal text-zinc-600">
                Quy định đặt tên video bên trong file .zip: <code className="rounded bg-zinc-100 px-1.5 py-0.5 font-mono font-semibold text-zinc-800">C1B1</code> (nghĩa là Chương 1 Bài 1, ví dụ: <code className="font-mono">C1B1.mp4</code>, <code className="font-mono">C1B2.mp4</code>…).
              </p>
            </div>
          </div>
          {error && <p role="alert" className="text-red-700">{error}</p>}
          <button disabled={saving || !categories?.length} className="rounded-lg bg-blue-900 px-5 py-2.5 text-white disabled:opacity-50">
            {saving ? 'Đang gửi…' : 'Gửi khóa học để duyệt'}
          </button>
        </fieldset>
      </form>
    </section>
  )
}
