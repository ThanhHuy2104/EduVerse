import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  Check,
  Copy,
  CreditCard,
  Landmark,
  ShieldCheck,
  Smartphone,
  Wallet,
} from 'lucide-react';
import { toast } from 'sonner';
import { DEMO_BALANCE, formatVND } from '../../../data/mockData.js';

const PAYMENT_METHODS = [
  {
    id: 'bank',
    label: 'Chuyển khoản ngân hàng',
    desc: 'Quét mã VietQR hoặc chuyển khoản thủ công',
    icon: Landmark,
  },
  {
    id: 'momo',
    label: 'Ví MoMo',
    desc: 'Quét mã QR hoặc chuyển qua số điện thoại MoMo',
    icon: Smartphone,
  },
  {
    id: 'atm',
    label: 'Thẻ ATM / Nội địa',
    desc: 'Nhập thông tin thẻ ATM để nạp trực tiếp',
    icon: CreditCard,
  },
];

const PAYMENT_DETAILS = {
  bank: {
    provider: 'Vietcombank (Minh họa)',
    accountLabel: 'Số tài khoản',
    accountNumber: '1029384756',
    accountName: 'CONG TY TNHH EDUVERSE',
    note: 'EDUVERSE NAP TIEN DEMO',
    qrLabel: 'Mã QR chuyển khoản Ngân hàng',
  },
  momo: {
    provider: 'Ví điện tử MoMo (Minh họa)',
    accountLabel: 'Số điện thoại MoMo',
    accountNumber: '0901234567',
    accountName: 'EDUVERSE PLATFORM',
    note: 'EDUVERSE MOMO DEMO',
    qrLabel: 'Mã QR thanh toán MoMo',
  },
};

function FakeQrCode({ label }) {
  return (
    <div className="flex flex-col items-center">
      <div className="rounded-xl border-2 border-zinc-200 bg-white p-2.5 shadow-xs">
        <svg
          role="img"
          aria-label={label}
          viewBox="0 0 120 120"
          className="h-44 w-44"
        >
          <rect width="120" height="120" fill="#ffffff" />
          <rect x="8" y="8" width="28" height="28" fill="#18181b" />
          <rect x="12" y="12" width="20" height="20" fill="#ffffff" />
          <rect x="16" y="16" width="12" height="12" fill="#1e3a8a" />

          <rect x="84" y="8" width="28" height="28" fill="#18181b" />
          <rect x="88" y="12" width="20" height="20" fill="#ffffff" />
          <rect x="92" y="16" width="12" height="12" fill="#1e3a8a" />

          <rect x="8" y="84" width="28" height="28" fill="#18181b" />
          <rect x="12" y="88" width="20" height="20" fill="#ffffff" />
          <rect x="16" y="92" width="12" height="12" fill="#1e3a8a" />

          <rect x="44" y="10" width="6" height="6" fill="#18181b" />
          <rect x="56" y="10" width="6" height="6" fill="#18181b" />
          <rect x="68" y="10" width="6" height="6" fill="#18181b" />
          <rect x="44" y="22" width="12" height="6" fill="#18181b" />
          <rect x="62" y="22" width="6" height="6" fill="#18181b" />
          <rect x="74" y="22" width="6" height="12" fill="#18181b" />

          <rect x="10" y="44" width="6" height="6" fill="#18181b" />
          <rect x="22" y="44" width="12" height="6" fill="#18181b" />
          <rect x="40" y="40" width="10" height="10" fill="#1e3a8a" />
          <rect x="56" y="44" width="6" height="6" fill="#18181b" />
          <rect x="68" y="40" width="12" height="6" fill="#18181b" />
          <rect x="86" y="44" width="6" height="12" fill="#18181b" />
          <rect x="98" y="44" width="12" height="6" fill="#18181b" />

          <rect x="10" y="56" width="12" height="6" fill="#18181b" />
          <rect x="28" y="56" width="6" height="12" fill="#18181b" />
          <rect x="44" y="56" width="6" height="6" fill="#18181b" />
          <rect x="56" y="56" width="12" height="12" fill="#1e3a8a" />
          <rect x="74" y="56" width="6" height="6" fill="#18181b" />
          <rect x="98" y="56" width="6" height="6" fill="#18181b" />
          <rect x="108" y="56" width="4" height="12" fill="#18181b" />

          <rect x="10" y="68" width="6" height="6" fill="#18181b" />
          <rect x="40" y="70" width="12" height="6" fill="#18181b" />
          <rect x="74" y="70" width="12" height="6" fill="#18181b" />
          <rect x="92" y="70" width="6" height="12" fill="#18181b" />
          <rect x="104" y="72" width="8" height="8" fill="#18181b" />

          <rect x="44" y="86" width="6" height="12" fill="#18181b" />
          <rect x="56" y="84" width="6" height="6" fill="#18181b" />
          <rect x="68" y="86" width="12" height="6" fill="#18181b" />
          <rect x="86" y="92" width="12" height="6" fill="#18181b" />
          <rect x="104" y="88" width="6" height="12" fill="#18181b" />
          <rect x="44" y="104" width="12" height="6" fill="#18181b" />
          <rect x="62" y="98" width="6" height="12" fill="#18181b" />
          <rect x="74" y="104" width="12" height="6" fill="#18181b" />
          <rect x="92" y="104" width="20" height="6" fill="#1e3a8a" />
        </svg>
      </div>
      <p className="mt-2 text-center text-xs text-zinc-500">
        {label} (minh họa)
      </p>
    </div>
  );
}

const TopUpPage = () => {
  const [amount, setAmount] = useState('');
  const [method, setMethod] = useState('bank');
  const [copiedField, setCopiedField] = useState('');

  const [atmBank, setAtmBank] = useState('Vietcombank');
  const [cardNumber, setCardNumber] = useState('');
  const [cardHolder, setCardHolder] = useState('');
  const [expiry, setExpiry] = useState('');

  const numericAmount = Math.max(0, Number(amount) || 0);
  const detail = PAYMENT_DETAILS[method];

  const handleCopy = async (text, fieldKey) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedField(fieldKey);
      toast.success('Đã sao chép.');
      setTimeout(() => setCopiedField(''), 1500);
    } catch {
      toast.warning('Không thể sao chép tự động.');
    }
  };

  const handleConfirmTransfer = () => {
    if (numericAmount < 10000) {
      toast.warning('Vui lòng nhập số tiền nạp tối thiểu 10.000đ.');
      return;
    }
    toast.success(
      `Đã ghi nhận yêu cầu nạp ${formatVND(numericAmount)} (giao diện minh họa).`,
    );
  };

  const handleAtmSubmit = (event) => {
    event.preventDefault();
    if (numericAmount < 10000) {
      toast.warning('Vui lòng nhập số tiền nạp tối thiểu 10.000đ.');
      return;
    }
    if (!cardNumber.trim() || !cardHolder.trim() || !expiry.trim()) {
      toast.warning('Vui lòng nhập đầy đủ thông tin thẻ ATM.');
      return;
    }
    toast.success(
      `Đã gửi yêu cầu nạp ${formatVND(numericAmount)} qua thẻ ATM ${atmBank} (giao diện minh họa).`,
    );
  };

  return (
    <section className="mx-auto max-w-6xl space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-3">
          <Link
            to="/profile"
            className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-3 py-1.5 text-xs font-medium text-zinc-600 hover:bg-zinc-50 hover:text-zinc-900"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Quay lại</span>
          </Link>
          <h1 className="text-xl font-bold text-zinc-900 sm:text-2xl">
            Nạp tiền vào tài khoản
          </h1>
        </div>

        <span className="rounded-full border border-amber-200 bg-amber-50 px-3 py-1 text-xs font-medium text-amber-800">
          Giao diện minh họa (chưa trừ tiền thật)
        </span>
      </div>

      {/* Bố cục 2 cột gọn trong 1 màn hình */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12 lg:items-stretch">
        {/* Cột trái */}
        <div className="flex flex-col gap-3 lg:col-span-5">
          {/* Nhập số tiền */}
          <div className="rounded-xl border border-zinc-200 bg-white p-4 shadow-sm">
            <label
              htmlFor="topup-amount"
              className="mb-1.5 block text-sm font-bold text-zinc-900"
            >
              Số tiền muốn nạp (VNĐ)
            </label>
            <input
              id="topup-amount"
              type="number"
              min="10000"
              step="1000"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="Ví dụ: 200000"
              className="w-full rounded-lg border border-zinc-300 bg-zinc-50 px-3 py-2 text-base font-bold text-zinc-900 placeholder:font-normal placeholder:text-zinc-400 focus:border-blue-900 focus:bg-white focus:outline-none"
            />
          </div>

          {/* Danh sách phương thức */}
          <div className="rounded-xl border border-zinc-200 bg-white p-4 shadow-sm">
            <h2 className="mb-2.5 text-sm font-bold text-zinc-900">
              Phương thức thanh toán
            </h2>

            <div className="space-y-2">
              {PAYMENT_METHODS.map((item) => {
                const Icon = item.icon;
                const active = method === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setMethod(item.id)}
                    className={`flex w-full cursor-pointer items-center gap-3 rounded-lg border p-2.5 text-left transition ${
                      active
                        ? 'border-blue-900 bg-blue-50/60 ring-1 ring-blue-900/20'
                        : 'border-zinc-200 bg-white hover:border-zinc-300 hover:bg-zinc-50'
                    }`}
                  >
                    <div
                      className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${
                        active
                          ? 'bg-blue-900 text-white'
                          : 'bg-zinc-100 text-zinc-700'
                      }`}
                    >
                      <Icon className="h-4 w-4" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-bold text-zinc-900">
                        {item.label}
                      </p>
                      <p className="truncate text-[11px] text-zinc-500">
                        {item.desc}
                      </p>
                    </div>
                    <div
                      className={`h-4 w-4 shrink-0 rounded-full border-2 ${
                        active
                          ? 'border-blue-900 bg-blue-900 shadow-[inset_0_0_0_2px_#ffffff]'
                          : 'border-zinc-300'
                      }`}
                    />
                  </button>
                );
              })}
            </div>
          </div>

          {/* Tóm tắt số dư */}
          <div className="rounded-xl border border-zinc-200 bg-white p-4 shadow-sm">
            <div className="space-y-1.5 text-sm">
              <div className="flex items-center justify-between text-zinc-600">
                <span className="flex items-center gap-1.5 text-xs">
                  <Wallet className="h-3.5 w-3.5 text-blue-900" />
                  <span>Số dư hiện tại</span>
                </span>
                <span className="text-xs font-semibold text-zinc-900">
                  {formatVND(DEMO_BALANCE)}
                </span>
              </div>
              <div className="flex items-center justify-between text-xs text-zinc-600">
                <span>Số tiền nạp</span>
                <span className="font-semibold text-blue-900">
                  +{formatVND(numericAmount)}
                </span>
              </div>
              <div className="flex items-center justify-between border-t border-zinc-100 pt-2">
                <span className="text-sm font-semibold text-zinc-900">
                  Số dư dự kiến
                </span>
                <span className="text-base font-bold text-emerald-700">
                  {formatVND(DEMO_BALANCE + numericAmount)}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Cột phải: Mã QR / STK + chú thích HOẶC Form nhập thẻ ATM */}
        <div className="flex flex-col rounded-xl border border-zinc-200 bg-white p-5 shadow-sm lg:col-span-7">
          <h2 className="border-b border-zinc-100 pb-2.5 text-base font-bold text-zinc-900">
            {detail ? detail.provider : 'Nhập thông tin thẻ ATM / Nội địa'}
          </h2>

          {detail ? (
            <div className="mt-4 flex flex-1 flex-col gap-4">
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-[auto_1fr] sm:items-center">
                <FakeQrCode label={detail.qrLabel} />

                <div className="w-full space-y-2.5 text-sm">
                  <div className="flex items-center justify-between rounded-lg border border-zinc-200 bg-zinc-50 px-3.5 py-2">
                    <div>
                      <p className="text-[11px] text-zinc-500">Chủ tài khoản</p>
                      <p className="text-xs font-bold text-zinc-900">
                        {detail.accountName}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-[11px] text-zinc-500">Số tiền nạp</p>
                      <p className="text-xs font-bold text-blue-900">
                        {formatVND(numericAmount)}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-2 rounded-lg border border-zinc-200 bg-zinc-50 px-3.5 py-2">
                    <div>
                      <p className="text-[11px] text-zinc-500">
                        {detail.accountLabel}
                      </p>
                      <p className="font-mono text-sm font-bold text-blue-900">
                        {detail.accountNumber}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleCopy(detail.accountNumber, 'account')}
                      className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-zinc-300 bg-white px-2.5 py-1 text-xs font-semibold text-zinc-700 hover:bg-zinc-50"
                    >
                      {copiedField === 'account' ? (
                        <Check className="h-3.5 w-3.5 text-emerald-600" />
                      ) : (
                        <Copy className="h-3.5 w-3.5" />
                      )}
                      <span>Sao chép</span>
                    </button>
                  </div>

                  <div className="flex items-center justify-between gap-2 rounded-lg border border-zinc-200 bg-zinc-50 px-3.5 py-2">
                    <div>
                      <p className="text-[11px] text-zinc-500">
                        Nội dung chuyển khoản (chú thích)
                      </p>
                      <p className="font-mono text-xs font-bold text-zinc-900">
                        {detail.note}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleCopy(detail.note, 'note')}
                      className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-zinc-300 bg-white px-2.5 py-1 text-xs font-semibold text-zinc-700 hover:bg-zinc-50"
                    >
                      {copiedField === 'note' ? (
                        <Check className="h-3.5 w-3.5 text-emerald-600" />
                      ) : (
                        <Copy className="h-3.5 w-3.5" />
                      )}
                      <span>Sao chép</span>
                    </button>
                  </div>
                </div>
              </div>

              {/* Hướng dẫn chuyển khoản 3 bước để lấp đầy cân đối khung phải */}
              <div className="grid grid-cols-1 gap-2.5 rounded-xl border border-zinc-200 bg-zinc-50 p-3.5 text-xs text-zinc-600 sm:grid-cols-3">
                <div className="flex items-start gap-2">
                  <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-blue-900 text-[10px] font-bold text-white">
                    1
                  </span>
                  <p>Mở ứng dụng ngân hàng hoặc MoMo và chọn <strong className="text-zinc-800">Quét mã QR</strong>.</p>
                </div>
                <div className="flex items-start gap-2">
                  <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-blue-900 text-[10px] font-bold text-white">
                    2
                  </span>
                  <p>Kiểm tra đúng <strong className="text-zinc-800">số tiền</strong> và <strong className="text-zinc-800">nội dung chuyển khoản</strong>.</p>
                </div>
                <div className="flex items-start gap-2">
                  <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-blue-900 text-[10px] font-bold text-white">
                    3
                  </span>
                  <p>Xác nhận giao dịch xong nhấn <strong className="text-zinc-800">Tôi đã chuyển khoản</strong>.</p>
                </div>
              </div>

              <div className="mt-auto space-y-2.5 border-t border-zinc-100 pt-3">
                <p className="flex items-start gap-2 text-xs text-zinc-500">
                  <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-blue-900" />
                  <span>
                    Vui lòng ghi đúng <strong className="text-zinc-800">nội dung chuyển khoản</strong>. Thông tin tài khoản và mã QR chỉ phục vụ minh họa giao diện.
                  </span>
                </p>

                <button
                  type="button"
                  onClick={handleConfirmTransfer}
                  className="w-full cursor-pointer rounded-lg bg-blue-900 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-800"
                >
                  Tôi đã chuyển khoản
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleAtmSubmit} className="mt-5 space-y-4">
              <div>
                <label
                  htmlFor="atm-bank"
                  className="mb-1.5 block text-sm font-medium text-zinc-800"
                >
                  Ngân hàng phát hành
                </label>
                <select
                  id="atm-bank"
                  value={atmBank}
                  onChange={(e) => setAtmBank(e.target.value)}
                  className="w-full rounded-lg border border-zinc-300 bg-white px-3.5 py-2.5 text-sm text-zinc-900 focus:border-blue-900 focus:outline-none"
                >
                  <option>Vietcombank</option>
                  <option>VietinBank</option>
                  <option>BIDV</option>
                  <option>Techcombank</option>
                  <option>MB Bank</option>
                  <option>ACB</option>
                </select>
              </div>

              <div>
                <label
                  htmlFor="atm-number"
                  className="mb-1.5 block text-sm font-medium text-zinc-800"
                >
                  Số thẻ ATM
                </label>
                <input
                  id="atm-number"
                  type="text"
                  value={cardNumber}
                  onChange={(e) => setCardNumber(e.target.value)}
                  placeholder="9704 xxxx xxxx xxxx"
                  className="w-full rounded-lg border border-zinc-300 bg-white px-3.5 py-2.5 font-mono text-sm text-zinc-900 focus:border-blue-900 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="atm-holder"
                    className="mb-1.5 block text-sm font-medium text-zinc-800"
                  >
                    Tên chủ thẻ (in trên thẻ)
                  </label>
                  <input
                    id="atm-holder"
                    type="text"
                    value={cardHolder}
                    onChange={(e) => setCardHolder(e.target.value.toUpperCase())}
                    placeholder="NGUYEN VAN A"
                    className="w-full rounded-lg border border-zinc-300 bg-white px-3.5 py-2.5 text-sm uppercase text-zinc-900 focus:border-blue-900 focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="atm-expiry"
                    className="mb-1.5 block text-sm font-medium text-zinc-800"
                  >
                    Ngày phát hành / Hết hạn
                  </label>
                  <input
                    id="atm-expiry"
                    type="text"
                    value={expiry}
                    onChange={(e) => setExpiry(e.target.value)}
                    placeholder="MM/YY"
                    maxLength={5}
                    className="w-full rounded-lg border border-zinc-300 bg-white px-3.5 py-2.5 font-mono text-sm text-zinc-900 focus:border-blue-900 focus:outline-none"
                  />
                </div>
              </div>

              <p className="flex items-start gap-2 rounded-lg bg-zinc-50 p-3 text-xs text-zinc-500">
                <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-blue-900" />
                <span>
                  Đây là biểu mẫu minh họa giao diện, không thu thập hay trừ tiền thật từ thẻ của bạn.
                </span>
              </p>

              <button
                type="submit"
                className="w-full cursor-pointer rounded-lg bg-blue-900 py-3 text-sm font-semibold text-white transition hover:bg-blue-800"
              >
                Xác nhận nạp {formatVND(numericAmount)}
              </button>
            </form>
          )}
        </div>
      </div>
    </section>
  );
};

export default TopUpPage;
