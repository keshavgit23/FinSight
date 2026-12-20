import { Select } from '../../components/ui/Select'
import type {
  Merchant,
  PaymentMethod,
  TransactionStatus,
} from '../../types/api.types'

export type ReportFilterValues = {
  merchantId: string
  status: TransactionStatus
  paymentMethod: PaymentMethod
  from: string
  to: string
}

type ReportFiltersProps = {
  value: ReportFilterValues
  merchants: Merchant[]
  onChange: (value: ReportFilterValues) => void
  disabled?: boolean
}

export function ReportFilters({
  value,
  merchants,
  onChange,
  disabled = false,
}: ReportFiltersProps) {
  const update = <Key extends keyof ReportFilterValues>(
    key: Key,
    nextValue: ReportFilterValues[Key],
  ) => {
    onChange({ ...value, [key]: nextValue })
  }

  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <label className="block">
        <span className="mb-1.5 block text-xs font-semibold text-slate-700">Merchant</span>
        <Select
          value={value.merchantId}
          disabled={disabled}
          onChange={(event) => update('merchantId', event.target.value)}
        >
          <option value="">All Merchants</option>
          {merchants.map((merchant) => (
            <option key={merchant.id} value={String(merchant.id)}>
              {merchant.name}
            </option>
          ))}
        </Select>
      </label>

      <label className="block">
        <span className="mb-1.5 block text-xs font-semibold text-slate-700">Transaction Status</span>
        <Select
          value={value.status}
          disabled={disabled}
          onChange={(event) => update('status', event.target.value as TransactionStatus)}
        >
          <option value="ALL">All statuses</option>
          <option value="INITIATED">Initiated</option>
          <option value="PENDING">Pending</option>
          <option value="SUCCESS">Success</option>
          <option value="FAILED">Failed</option>
          <option value="CANCELLED">Cancelled</option>
        </Select>
      </label>

      <label className="block">
        <span className="mb-1.5 block text-xs font-semibold text-slate-700">Payment Method</span>
        <Select
          value={value.paymentMethod}
          disabled={disabled}
          onChange={(event) => update('paymentMethod', event.target.value as PaymentMethod)}
        >
          <option value="ALL">All methods</option>
          <option value="UPI">UPI</option>
          <option value="CARD">Card</option>
          <option value="NET_BANKING">Net Banking</option>
          <option value="WALLET">Wallet</option>
          <option value="BANK_TRANSFER">Bank Transfer</option>
        </Select>
      </label>

      <div className="grid grid-cols-2 gap-3">
        <label className="block">
          <span className="mb-1.5 block text-xs font-semibold text-slate-700">From</span>
          <input
            type="date"
            value={value.from}
            disabled={disabled}
            onChange={(event) => update('from', event.target.value)}
            className="h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm outline-none focus:border-blue-700 focus:ring-2 focus:ring-blue-100"
          />
        </label>
        <label className="block">
          <span className="mb-1.5 block text-xs font-semibold text-slate-700">To</span>
          <input
            type="date"
            value={value.to}
            disabled={disabled}
            onChange={(event) => update('to', event.target.value)}
            className="h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm outline-none focus:border-blue-700 focus:ring-2 focus:ring-blue-100"
          />
        </label>
      </div>
    </div>
  )
}
