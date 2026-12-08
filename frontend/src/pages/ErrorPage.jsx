import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  AlertTriangle,
  BookX,
  FileQuestion,
  Lock,
  LogIn,
  ShieldAlert,
  WifiOff,
} from 'lucide-react';

const PRESETS = {
  'not-found': {
    code: '404',
    title: 'Không tìm thấy trang',
    description: 'Đường dẫn bạn truy cập không tồn tại hoặc đã bị thay đổi.',
    icon: FileQuestion,
    primaryAction: { label: 'Về trang chủ', to: '/' },
  },
  'course-not-found': {
    code: '404',
    title: 'Khóa học không tồn tại',
    description: 'Khóa học bạn tìm không tồn tại, chưa được duyệt hoặc đã bị gỡ.',
    icon: BookX,
    primaryAction: { label: 'Danh sách khóa học', to: '/courses' },
  },
  'lesson-not-found': {
    code: '404',
    title: 'Bài học không tồn tại',
    description: 'Bài học này không tồn tại hoặc khóa học chưa sẵn sàng.',
    icon: FileQuestion,
    primaryAction: { label: 'Khóa học của tôi', to: '/my-courses' },
  },
  unauthorized: {
    code: '401',
    title: 'Vui lòng đăng nhập',
    description: 'Bạn cần đăng nhập để tiếp tục truy cập nội dung này.',
    icon: LogIn,
    primaryAction: { label: 'Đăng nhập', to: '/signin' },
  },
  forbidden: {
    code: '403',
    title: 'Không có quyền truy cập',
    description: 'Bạn không có quyền truy cập nội dung này.',
    icon: ShieldAlert,
    primaryAction: { label: 'Về trang chủ', to: '/' },
  },
  'not-enrolled': {
    code: '403',
    title: 'Bạn chưa đăng ký khóa học này',
    description: 'Hãy đăng ký khóa học để mở khóa video bài giảng.',
    icon: Lock,
    primaryAction: { label: 'Khám phá khóa học', to: '/courses' },
  },
  network: {
    code: 'Lỗi kết nối',
    title: 'Không thể kết nối tới máy chủ',
    description: 'Vui lòng kiểm tra kết nối mạng và thử lại.',
    icon: WifiOff,
    primaryAction: { label: 'Về trang chủ', to: '/' },
  },
  server: {
    code: '500',
    title: 'Đã xảy ra lỗi',
    description: 'Không thể tải dữ liệu lúc này. Vui lòng thử lại sau.',
    icon: AlertTriangle,
    primaryAction: { label: 'Về trang chủ', to: '/' },
  },
};

const resolvePresetKey = (type, status, isNetworkError) => {
  if (type && PRESETS[type]) return type;
  if (isNetworkError) return 'network';
  if (status === 401) return 'unauthorized';
  if (status === 403) return 'forbidden';
  if (status === 400 || status === 404) return 'not-found';
  if (status >= 500 || status) return 'server';
  return 'not-found';
};

const ErrorPage = (props) => {
  const location = useLocation();
  const navigate = useNavigate();
  const state = location.state && typeof location.state === 'object' ? location.state : {};

  const type = props.type ?? state.type;
  const error = props.error ?? state.error;
  const status = props.status ?? state.status ?? error?.response?.status;
  const isNetworkError = Boolean(error && !error.response && error.code !== 'ERR_CANCELED');
  const serverMessage = error?.response?.data?.message;

  const presetKey = resolvePresetKey(type, status, isNetworkError);
  const preset = PRESETS[presetKey];

  const code =
    props.code !== undefined
      ? props.code
      : state.code !== undefined
        ? state.code
        : status && presetKey === 'server'
          ? String(status)
          : preset.code;

  const title = props.title ?? state.title ?? preset.title;
  const description =
    props.description ??
    props.message ??
    state.description ??
    state.message ??
    serverMessage ??
    preset.description;

  const Icon = props.icon ?? preset.icon;
  const onRetry = props.onRetry;
  const showBackButton = props.showBackButton ?? true;

  const primaryAction =
    props.primaryAction === null
      ? null
      : (props.primaryAction ?? state.primaryAction ?? preset.primaryAction);

  const canRetry = Boolean(onRetry) || presetKey === 'server' || presetKey === 'network';
  const handleRetry = onRetry || (() => window.location.reload());

  return (
    <section
      role="alert"
      aria-live="assertive"
      className="mx-auto flex min-h-[55vh] max-w-md flex-col items-center justify-center px-4 py-12 text-center"
    >
      <Icon className="h-10 w-10 text-zinc-400" />

      {code && (
        <p className="mt-3 text-xs font-semibold tracking-wider text-blue-900 uppercase">
          {code}
        </p>
      )}

      <h1 className="mt-1 text-xl font-bold text-zinc-900 sm:text-2xl">{title}</h1>

      <p className="mt-2 text-sm text-zinc-500">{description}</p>

      <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
        {canRetry && (
          <button
            type="button"
            onClick={handleRetry}
            className="cursor-pointer rounded-lg bg-blue-900 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-800"
          >
            Thử lại
          </button>
        )}

        {primaryAction &&
          (primaryAction.to ? (
            <Link
              to={primaryAction.to}
              className={
                canRetry
                  ? 'rounded-lg border border-zinc-300 px-4 py-2 text-sm font-semibold text-zinc-700 hover:bg-zinc-50'
                  : 'rounded-lg bg-blue-900 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-800'
              }
            >
              {primaryAction.label}
            </Link>
          ) : (
            <button
              type="button"
              onClick={primaryAction.onClick}
              className={
                canRetry
                  ? 'cursor-pointer rounded-lg border border-zinc-300 px-4 py-2 text-sm font-semibold text-zinc-700 hover:bg-zinc-50'
                  : 'cursor-pointer rounded-lg bg-blue-900 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-800'
              }
            >
              {primaryAction.label}
            </button>
          ))}

        {showBackButton && (
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="cursor-pointer px-2 py-2 text-sm font-medium text-zinc-500 hover:text-zinc-900"
          >
            Quay lại
          </button>
        )}
      </div>
    </section>
  );
};

export default ErrorPage;
