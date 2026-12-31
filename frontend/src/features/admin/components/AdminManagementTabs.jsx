import { useState } from 'react';
import {
  Info,
  Layers,
  Lock,
  Pencil,
  Plus,
  Search,
  Trash2,
  Unlock,
  Users,
  Check,
  X,
} from 'lucide-react';
import { toast } from 'sonner';

export function AdminCategoriesTab({ categories, onCategoriesChange, courses }) {
  const [search, setSearch] = useState('');
  const [newName, setNewName] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [editingName, setEditingName] = useState('');

  const keyword = search.trim().toLowerCase();

  const rows = categories
    .map((cat) => {
      const matched = courses.filter((c) => c.category === cat.name);
      return {
        ...cat,
        total: matched.length,
        approved: matched.filter((c) => c.status === 'APPROVED').length,
        pending: matched.filter((c) => c.status === 'PENDING').length,
        lessons: matched.reduce((sum, c) => sum + Number(c.totalLessons || 0), 0),
      };
    })
    .filter((cat) => !keyword || cat.name.toLowerCase().includes(keyword))
    .sort((a, b) => b.total - a.total || a.name.localeCompare(b.name, 'vi'));

  const handleAdd = (e) => {
    e.preventDefault();
    const trimmed = newName.trim();
    if (!trimmed) {
      toast.warning('Vui lòng nhập tên danh mục.');
      return;
    }
    if (categories.some((c) => c.name.toLowerCase() === trimmed.toLowerCase())) {
      toast.warning('Danh mục này đã tồn tại.');
      return;
    }
    onCategoriesChange([...categories, { id: `demo-${Date.now()}`, name: trimmed }]);
    setNewName('');
    toast.success(`Đã thêm danh mục "${trimmed}" (minh họa).`);
  };

  const handleSaveEdit = (id) => {
    const trimmed = editingName.trim();
    if (!trimmed) {
      toast.warning('Tên danh mục không được để trống.');
      return;
    }
    onCategoriesChange(
      categories.map((c) => (c.id === id ? { ...c, name: trimmed } : c))
    );
    setEditingId(null);
    setEditingName('');
    toast.success('Đã cập nhật tên danh mục (minh họa).');
  };

  const handleDelete = (row) => {
    if (row.total > 0) {
      toast.warning(`Không thể xóa "${row.name}" vì đang có ${row.total} khóa học.`);
      return;
    }
    if (!window.confirm(`Xóa danh mục "${row.name}"?`)) return;
    onCategoriesChange(categories.filter((c) => c.id !== row.id));
    toast.success(`Đã xóa danh mục "${row.name}" (minh họa).`);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-start gap-2 rounded-xl border border-blue-200 bg-blue-50 px-4 py-3 text-xs text-blue-900">
        <Info className="mt-0.5 h-4 w-4 shrink-0" />
        <p>
          Danh sách và số lượng khóa học lấy từ dữ liệu thật. Thao tác{' '}
          <strong>thêm / sửa / xóa</strong> hiện chỉ lưu tạm ở giao diện (chưa có API backend).
        </p>
      </div>

      {/* Thêm mới + Tìm kiếm */}
      <div className="flex flex-col gap-3 rounded-xl border border-zinc-200 bg-white p-4 shadow-sm sm:flex-row sm:items-center sm:justify-between">
        <form onSubmit={handleAdd} className="flex flex-1 gap-2 sm:max-w-md">
          <input
            type="text"
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            placeholder="Nhập tên danh mục mới..."
            className="flex-1 rounded-lg border border-zinc-300 bg-zinc-50 px-3 py-2 text-sm focus:border-blue-900 focus:bg-white focus:outline-none"
          />
          <button
            type="submit"
            className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-lg bg-blue-900 px-3.5 py-2 text-sm font-semibold text-white hover:bg-blue-800"
          >
            <Plus className="h-4 w-4" />
            Thêm
          </button>
        </form>

        <div className="relative w-full sm:w-64">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Tìm danh mục..."
            className="w-full rounded-lg border border-zinc-300 bg-zinc-50 py-2 pl-9 pr-3 text-sm focus:border-blue-900 focus:bg-white focus:outline-none"
          />
        </div>
      </div>

      {/* Bảng danh mục */}
      <div className="overflow-x-auto rounded-xl border border-zinc-200 bg-white shadow-sm">
        <table className="w-full min-w-[600px] text-left text-sm">
          <thead className="border-b border-zinc-200 bg-zinc-50 text-xs font-semibold text-zinc-600">
            <tr>
              <th className="px-4 py-3">Danh mục</th>
              <th className="px-4 py-3 text-center">Tổng khóa</th>
              <th className="px-4 py-3 text-center">Đã duyệt</th>
              <th className="px-4 py-3 text-center">Chờ duyệt</th>
              <th className="px-4 py-3 text-center">Bài giảng</th>
              <th className="px-4 py-3 text-right">Thao tác</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-100">
            {rows.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-4 py-10 text-center text-zinc-500">
                  Không có danh mục nào phù hợp.
                </td>
              </tr>
            ) : (
              rows.map((row) => {
                const isEditing = editingId === row.id;
                return (
                  <tr key={row.id} className="hover:bg-zinc-50/70">
                    <td className="px-4 py-3 font-semibold text-zinc-900">
                      {isEditing ? (
                        <input
                          type="text"
                          value={editingName}
                          onChange={(e) => setEditingName(e.target.value)}
                          className="w-full max-w-xs rounded-md border border-blue-900 px-2.5 py-1 text-sm focus:outline-none"
                          autoFocus
                        />
                      ) : (
                        <span className="inline-flex items-center gap-2">
                          <Layers className="h-4 w-4 text-blue-900" />
                          {row.name}
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-center font-bold text-zinc-900">{row.total}</td>
                    <td className="px-4 py-3 text-center text-emerald-700">{row.approved}</td>
                    <td className="px-4 py-3 text-center text-amber-700">{row.pending}</td>
                    <td className="px-4 py-3 text-center text-zinc-600">{row.lessons}</td>
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-end gap-1.5">
                        {isEditing ? (
                          <>
                            <button
                              type="button"
                              onClick={() => handleSaveEdit(row.id)}
                              className="cursor-pointer rounded-md bg-emerald-600 p-1.5 text-white hover:bg-emerald-700"
                              title="Lưu"
                            >
                              <Check className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => setEditingId(null)}
                              className="cursor-pointer rounded-md border border-zinc-200 p-1.5 text-zinc-600 hover:bg-zinc-100"
                              title="Hủy"
                            >
                              <X className="h-3.5 w-3.5" />
                            </button>
                          </>
                        ) : (
                          <>
                            <button
                              type="button"
                              onClick={() => {
                                setEditingId(row.id);
                                setEditingName(row.name);
                              }}
                              className="cursor-pointer rounded-md border border-zinc-200 p-1.5 text-zinc-600 hover:bg-zinc-100 hover:text-blue-900"
                              title="Sửa tên"
                            >
                              <Pencil className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDelete(row)}
                              className="cursor-pointer rounded-md border border-red-200 bg-red-50 p-1.5 text-red-700 hover:bg-red-100"
                              title="Xóa danh mục"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

const DEMO_STUDENTS = [
  { id: 'stu-1', name: 'Nguyễn Minh Anh', role: 'STUDENT', total: 0, approved: 0, lessons: 0, isDemo: true },
  { id: 'stu-2', name: 'Trần Quốc Bảo', role: 'STUDENT', total: 0, approved: 0, lessons: 0, isDemo: true },
  { id: 'stu-3', name: 'Lê Thu Hà', role: 'STUDENT', total: 0, approved: 0, lessons: 0, isDemo: true },
];

export function AdminUsersTab({ instructors, onViewInstructorCourses }) {
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('ALL');
  const [lockedIds, setLockedIds] = useState([]);

  const allUsers = [
    ...instructors.map((inst) => ({
      id: `inst-${inst.name}`,
      name: inst.name,
      role: 'INSTRUCTOR',
      total: inst.total,
      approved: inst.approved,
      lessons: inst.lessons,
      isDemo: false,
    })),
    ...DEMO_STUDENTS,
  ];

  const keyword = search.trim().toLowerCase();
  const filtered = allUsers.filter((u) => {
    if (roleFilter !== 'ALL' && u.role !== roleFilter) return false;
    if (keyword && !u.name.toLowerCase().includes(keyword)) return false;
    return true;
  });

  const toggleLock = (user) => {
    const isLocked = lockedIds.includes(user.id);
    setLockedIds((prev) =>
      isLocked ? prev.filter((id) => id !== user.id) : [...prev, user.id]
    );
    toast.success(
      isLocked
        ? `Đã mở khóa tài khoản "${user.name}" (minh họa).`
        : `Đã khóa tài khoản "${user.name}" (minh họa).`
    );
  };

  return (
    <div className="space-y-4">
      <div className="flex items-start gap-2 rounded-xl border border-blue-200 bg-blue-50 px-4 py-3 text-xs text-blue-900">
        <Info className="mt-0.5 h-4 w-4 shrink-0" />
        <p>
          Danh sách <strong>Giảng viên</strong> được tổng hợp từ khóa học thật. Tài khoản học viên
          và thao tác <strong>Khóa / Mở khóa</strong> là giao diện minh họa (chưa có API backend).
        </p>
      </div>

      {/* Bộ lọc + Tìm kiếm */}
      <div className="flex flex-col gap-3 rounded-xl border border-zinc-200 bg-white p-4 shadow-sm sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-2">
          {[
            { value: 'ALL', label: `Tất cả (${allUsers.length})` },
            { value: 'INSTRUCTOR', label: `Giảng viên (${instructors.length})` },
            { value: 'STUDENT', label: `Học viên (${DEMO_STUDENTS.length})` },
          ].map((tab) => (
            <button
              key={tab.value}
              type="button"
              onClick={() => setRoleFilter(tab.value)}
              className={`cursor-pointer rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                roleFilter === tab.value
                  ? 'bg-blue-900 text-white'
                  : 'bg-zinc-100 text-zinc-700 hover:bg-zinc-200'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Tìm tên người dùng..."
            className="w-full rounded-lg border border-zinc-300 bg-zinc-50 py-2 pl-9 pr-3 text-sm focus:border-blue-900 focus:bg-white focus:outline-none"
          />
        </div>
      </div>

      {/* Bảng người dùng */}
      <div className="overflow-x-auto rounded-xl border border-zinc-200 bg-white shadow-sm">
        <table className="w-full min-w-[660px] text-left text-sm">
          <thead className="border-b border-zinc-200 bg-zinc-50 text-xs font-semibold text-zinc-600">
            <tr>
              <th className="px-4 py-3">Người dùng</th>
              <th className="px-4 py-3">Vai trò</th>
              <th className="px-4 py-3 text-center">Khóa học</th>
              <th className="px-4 py-3 text-center">Bài giảng</th>
              <th className="px-4 py-3 text-center">Trạng thái</th>
              <th className="px-4 py-3 text-right">Thao tác</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-100">
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-4 py-10 text-center text-zinc-500">
                  <Users className="mx-auto mb-2 h-6 w-6 text-zinc-300" />
                  Không tìm thấy người dùng phù hợp.
                </td>
              </tr>
            ) : (
              filtered.map((user) => {
                const isLocked = lockedIds.includes(user.id);
                return (
                  <tr key={user.id} className="hover:bg-zinc-50/70">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2.5">
                        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-blue-50 text-xs font-bold text-blue-900">
                          {user.name.slice(0, 2).toUpperCase()}
                        </span>
                        <div>
                          <p className="font-semibold text-zinc-900">{user.name}</p>
                          {user.isDemo && (
                            <span className="text-[11px] text-zinc-400">Dữ liệu mẫu</span>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                          user.role === 'INSTRUCTOR'
                            ? 'bg-blue-50 text-blue-900'
                            : 'bg-zinc-100 text-zinc-700'
                        }`}
                      >
                        {user.role === 'INSTRUCTOR' ? 'Giảng viên' : 'Học viên'}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-center text-zinc-700">
                      {user.role === 'INSTRUCTOR' ? `${user.approved}/${user.total}` : '—'}
                    </td>
                    <td className="px-4 py-3 text-center text-zinc-600">
                      {user.role === 'INSTRUCTOR' ? user.lessons : '—'}
                    </td>
                    <td className="px-4 py-3 text-center">
                      <span
                        className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${
                          isLocked
                            ? 'border-red-200 bg-red-50 text-red-700'
                            : 'border-emerald-200 bg-emerald-50 text-emerald-700'
                        }`}
                      >
                        {isLocked ? 'Đã khóa' : 'Hoạt động'}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-end gap-1.5">
                        {user.role === 'INSTRUCTOR' && (
                          <button
                            type="button"
                            onClick={() => onViewInstructorCourses(user.name)}
                            className="cursor-pointer rounded-md border border-zinc-200 px-2.5 py-1.5 text-xs font-semibold text-blue-900 hover:bg-blue-50"
                          >
                            Xem khóa
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => toggleLock(user)}
                          className={`inline-flex cursor-pointer items-center gap-1 rounded-md border px-2.5 py-1.5 text-xs font-semibold ${
                            isLocked
                              ? 'border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                              : 'border-red-200 bg-red-50 text-red-700 hover:bg-red-100'
                          }`}
                        >
                          {isLocked ? (
                            <>
                              <Unlock className="h-3.5 w-3.5" />
                              Mở
                            </>
                          ) : (
                            <>
                              <Lock className="h-3.5 w-3.5" />
                              Khóa
                            </>
                          )}
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
