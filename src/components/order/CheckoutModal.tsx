import { useState, useMemo } from 'react'
import {
  CreditCard,
  Lock,
  CheckCircle,
  FileText,
  X,
  ArrowRight,
  Tag,
} from 'lucide-react'
import { useUserStore } from '@/stores/userStore'
import { useProductStore } from '@/stores/productStore'
import { useCouponStore } from '@/stores/couponStore'
import { useEconomyStore } from '@/stores/economyStore'
import { formatPrice } from '@/utils/formatters'
import type { CartItem, Coupon } from '@/types'

interface CheckoutModalProps {
  isOpen: boolean
  onClose: () => void
  onSuccess: (orderId: string) => void
  items: CartItem[]
  total: number
  onCheckoutAction: (couponId?: string) => { success: boolean; orderId?: string; error?: string }
}

export function CheckoutModal({
  isOpen,
  onClose,
  onSuccess,
  items,
  total,
  onCheckoutAction,
}: CheckoutModalProps) {
  const [step, setStep] = useState<'payment' | 'invoice'>('payment')
  const [orderId, setOrderId] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [isProcessing, setIsProcessing] = useState(false)

  // Coupon state
  const [couponCode, setCouponCode] = useState('')
  const [appliedCoupon, setAppliedCoupon] = useState<Coupon | null>(null)
  const [couponError, setCouponError] = useState<string | null>(null)
  const [couponSuccess, setCouponSuccess] = useState<string | null>(null)

  const name = useUserStore((s) => s.name)
  const getProductById = useProductStore((s) => s.getProductById)

  const cardDetails = useMemo(() => {
    return {
      holder: name || 'Alışveriş Tutkunu',
      number: '4355 9812 3456 1923',
      expiry: '12/31',
      cvv: '321',
      bank: 'DOPAMİN BANK',
    }
  }, [name])

  const discountAmount = useMemo(() => {
    return appliedCoupon ? Math.round(total * (appliedCoupon.discount / 100)) : 0
  }, [appliedCoupon, total])

  const finalPrice = useMemo(() => {
    return Math.max(0, total - discountAmount)
  }, [total, discountAmount])

  const baseTotal = useMemo(() => {
    return items.reduce((sum, item) => {
      const product = getProductById(item.productId)
      return sum + (product?.price ?? 0) * item.quantity
    }, 0)
  }, [items, getProductById])

  const eventDiff = useMemo(() => {
    return total - baseTotal
  }, [total, baseTotal])

  const invoiceItems = useMemo(() => {
    const economyStore = useEconomyStore.getState()
    return items.map((item) => {
      const product = getProductById(item.productId)
      if (!product) {
        return {
          productId: item.productId,
          name: 'Bilinmeyen Ürün',
          quantity: item.quantity,
          price: 0,
          total: 0,
        }
      }
      const priceInfo = economyStore.getProductPriceInfo(product)
      return {
        productId: item.productId,
        name: product.name,
        quantity: item.quantity,
        price: priceInfo.finalPrice,
        total: priceInfo.finalPrice * item.quantity,
      }
    })
  }, [items, getProductById])

  if (!isOpen) return null

  const handleApplyCoupon = (e: React.MouseEvent) => {
    e.preventDefault()
    setCouponError(null)
    setCouponSuccess(null)

    if (!couponCode.trim()) return

    const result = useCouponStore.getState().validateAndApplyCoupon(couponCode, total)
    if (result.success && result.coupon) {
      setAppliedCoupon(result.coupon)
      setCouponSuccess(`%${result.coupon.discount} indirim uygulandı!`)
    } else {
      setAppliedCoupon(null)
      setCouponError(result.error ?? 'Geçersiz kupon kodu.')
    }
  }

  const handlePaymentSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    setIsProcessing(true)
    setError(null)

    // Simulate small latency for premium payment feeling
    setTimeout(() => {
      const result = onCheckoutAction(appliedCoupon?.id)
      setIsProcessing(false)
      if (result.success && result.orderId) {
        setOrderId(result.orderId)
        setStep('invoice')
      } else {
        setError(result.error ?? 'Ödeme onaylanamadı.')
      }
    }, 1200)
  }

  const handleClose = () => {
    setCouponCode('')
    setAppliedCoupon(null)
    setCouponSuccess(null)
    setCouponError(null)
    setError(null)
    onClose()
  }

  const handleFinish = () => {
    if (orderId) {
      onSuccess(orderId)
    }
    setStep('payment')
    setOrderId(null)
    setCouponCode('')
    setAppliedCoupon(null)
    setCouponSuccess(null)
    setCouponError(null)
    setError(null)
    onClose()
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-md transition-all duration-300">
      <div className="relative w-full max-w-lg overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl transition-all duration-300 dark:border-slate-800 dark:bg-slate-900 max-h-[95vh] flex flex-col animate-in fade-in zoom-in duration-200">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-100 p-4 dark:border-slate-800">
          <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
            {step === 'payment' ? (
              <>
                <CreditCard className="h-5 w-5 text-brand-500" /> Güvenli Ödeme
              </>
            ) : (
              <>
                <FileText className="h-5 w-5 text-brand-500" /> Sipariş Faturası
              </>
            )}
          </h2>
          {step === 'payment' && (
            <button
              onClick={handleClose}
              disabled={isProcessing}
              className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-slate-800 dark:hover:text-slate-300"
            >
              <X className="h-5 w-5" />
            </button>
          )}
        </div>

        {/* Content */}
        <div className="overflow-y-auto p-6 flex-1 scrollbar-hide">
          {step === 'payment' ? (
            <form onSubmit={handlePaymentSubmit} className="space-y-4">
              {/* Premium Card Design */}
              <div className="relative overflow-hidden rounded-xl bg-gradient-to-br from-brand-600 to-amber-500 p-5 text-white shadow-lg">
                <div className="absolute inset-0 bg-white/5 backdrop-blur-[0.5px]"></div>
                
                <div className="relative flex flex-col justify-between h-32">
                  <div className="flex justify-between items-start">
                    <div>
                      <p className="text-[10px] uppercase tracking-widest text-brand-200 font-bold">
                        {cardDetails.bank}
                      </p>
                      <div className="mt-2 h-6 w-9 rounded bg-amber-400/80"></div>
                    </div>
                    <span className="text-xs font-bold italic text-white/95">Dopamin Pay</span>
                  </div>

                  <div className="space-y-1">
                    <p className="text-base font-semibold tracking-wider font-mono">
                      {cardDetails.number}
                    </p>
                    <div className="flex justify-between text-[8px] uppercase tracking-wider text-brand-100">
                      <div>
                        <p className="opacity-70">Kart Sahibi</p>
                        <p className="font-semibold text-white">{cardDetails.holder}</p>
                      </div>
                      <div className="text-right">
                        <p className="opacity-70">Son Kul.</p>
                        <p className="font-semibold text-white">{cardDetails.expiry}</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Disabled inputs */}
              <div className="space-y-3">
                <div>
                  <label className="block text-[10px] font-semibold text-slate-500 uppercase tracking-wider">
                    Kart Üzerindeki İsim
                  </label>
                  <input
                    type="text"
                    value={cardDetails.holder}
                    readOnly
                    className="mt-1 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs text-slate-500 outline-none cursor-not-allowed dark:border-slate-800 dark:bg-slate-800/50 dark:text-slate-400"
                  />
                </div>

                <div className="grid grid-cols-3 gap-2">
                  <div className="col-span-2">
                    <label className="block text-[10px] font-semibold text-slate-500 uppercase tracking-wider">
                      Kart Numarası
                    </label>
                    <input
                      type="text"
                      value={cardDetails.number}
                      readOnly
                      className="mt-1 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs text-slate-500 outline-none cursor-not-allowed dark:border-slate-800 dark:bg-slate-800/50 dark:text-slate-400 font-mono"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-semibold text-slate-500 uppercase tracking-wider">
                      CVV
                    </label>
                    <input
                      type="text"
                      value={cardDetails.cvv}
                      readOnly
                      className="mt-1 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs text-slate-500 outline-none cursor-not-allowed dark:border-slate-800 dark:bg-slate-800/50 dark:text-slate-400"
                    />
                  </div>
                </div>
              </div>

              {/* Kupon Kodu Girişi */}
              <div className="rounded-xl border border-slate-200 bg-slate-50/50 p-4 dark:border-slate-800 dark:bg-slate-800/20 space-y-2.5">
                <label className="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider flex items-center gap-1">
                  <Tag className="h-3 w-3 text-brand-500" /> İndirim Kuponu Uygula
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    placeholder="KUPON KODU GİRİN"
                    value={couponCode}
                    onChange={(e) => setCouponCode(e.target.value)}
                    className="flex-1 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs outline-none focus:border-brand-500 dark:border-slate-700 dark:bg-slate-900 dark:text-white font-mono uppercase"
                  />
                  <button
                    type="button"
                    onClick={handleApplyCoupon}
                    className="rounded-lg bg-slate-900 dark:bg-slate-800 dark:hover:bg-slate-750 px-4 py-1.5 text-xs font-bold text-white hover:bg-slate-800"
                  >
                    Uygula
                  </button>
                </div>

                {couponError && (
                  <p className="text-[10px] text-red-500 font-semibold">{couponError}</p>
                )}
                {couponSuccess && (
                  <p className="text-[10px] text-emerald-500 font-semibold">{couponSuccess}</p>
                )}

                {/* Fiyat Özeti */}
                <div className="border-t border-slate-200 dark:border-slate-700 pt-2.5 space-y-1.5 text-xs text-slate-500">
                  <div className="flex justify-between">
                    <span>Sepet Toplamı (Taban Fiyat):</span>
                    <span className="font-mono">{formatPrice(baseTotal)}</span>
                  </div>
                  
                  {eventDiff !== 0 && (
                    <div className={`flex justify-between font-medium ${eventDiff < 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-red-500'}`}>
                      <span>{eventDiff < 0 ? 'Etkinlik İndirimi:' : 'Ekonomik Kriz Zammı (+%25):'}</span>
                      <span className="font-mono">{eventDiff < 0 ? '-' : '+'}{formatPrice(Math.abs(eventDiff))}</span>
                    </div>
                  )}

                  {appliedCoupon && (
                    <div className="flex justify-between text-emerald-600 dark:text-emerald-400 font-medium border-t border-dashed border-slate-200 dark:border-slate-700 pt-1.5">
                      <span>Kupon İndirimi (%{appliedCoupon.discount}):</span>
                      <span className="font-mono">-{formatPrice(discountAmount)}</span>
                    </div>
                  )}

                  <div className="flex justify-between font-bold text-slate-800 dark:text-slate-250 text-xs border-t border-slate-200 dark:border-slate-700 pt-2">
                    <span>Ödenecek Tutar:</span>
                    <span className="font-mono text-brand-600 dark:text-brand-400 text-sm font-black">{formatPrice(finalPrice)}</span>
                  </div>
                </div>
              </div>

              {/* Secure lock info */}
              <div className="flex items-center gap-2 rounded-lg bg-emerald-50 px-3 py-2 text-[10px] text-emerald-700 dark:bg-emerald-950/20 dark:text-emerald-400">
                <Lock className="h-3.5 w-3.5 shrink-0" />
                <span>Kart bilgileri otomatik doldurulmuştur. Düzenleme yapılamaz. Dopamin kredisi hesabınızdan düşülecektir.</span>
              </div>

              {error && (
                <div className="rounded-lg bg-red-50 p-2.5 text-xs text-red-600 dark:bg-red-950/20 dark:text-red-400">
                  {error}
                </div>
              )}

              {/* Action */}
              <button
                type="submit"
                disabled={isProcessing}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-brand-500 py-3 font-bold text-white transition-colors hover:bg-brand-600 disabled:opacity-50 text-sm"
              >
                {isProcessing ? (
                  <div className="h-5 w-5 animate-spin rounded-full border-2 border-white border-t-transparent" />
                ) : (
                  <>
                    Ödemeyi Tamamla ({formatPrice(finalPrice)}) <ArrowRight className="h-4 w-4" />
                  </>
                )}
              </button>
            </form>
          ) : (
            /* Invoice View */
            <div className="space-y-6">
              {/* Success Banner */}
              <div className="flex flex-col items-center text-center">
                <CheckCircle className="h-12 w-12 text-emerald-500 animate-bounce" />
                <h3 className="mt-2 text-lg font-bold text-slate-900 dark:text-white">
                  Siparişiniz Alındı!
                </h3>
                <p className="text-xs text-slate-500">
                  Ödemeniz başarıyla tamamlandı ve faturanız oluşturuldu.
                </p>
              </div>

              {/* Invoice Layout */}
              <div className="relative overflow-hidden rounded-xl border-2 border-dashed border-slate-200 bg-slate-50/50 p-5 dark:border-slate-700 dark:bg-slate-800/20">
                {/* Stamp */}
                <div className="absolute right-4 top-4 rotate-12 border-4 border-emerald-500 px-3 py-1 text-xs font-bold text-emerald-500 uppercase tracking-widest rounded-lg opacity-80 select-none">
                  ÖDENDİ
                </div>

                <div className="space-y-4">
                  {/* Invoice Meta */}
                  <div className="flex justify-between text-[10px] text-slate-500">
                    <div>
                      <p className="font-bold text-slate-800 dark:text-slate-300">HEPSY DOPAMİN CO.</p>
                      <p>Maslak, Dopamin Plaza</p>
                      <p>İstanbul, Türkiye</p>
                    </div>
                    <div className="text-right">
                      <p className="font-bold text-slate-800 dark:text-slate-300">FATURA</p>
                      <p>No: {orderId}</p>
                      <p>Tarih: {new Date().toLocaleDateString('tr-TR')}</p>
                    </div>
                  </div>

                  <hr className="border-slate-200 dark:border-slate-700" />

                  {/* Customer Info */}
                  <div className="text-xs">
                    <p className="font-bold text-slate-400 uppercase tracking-wider">Müşteri Bilgileri</p>
                    <p className="mt-1 font-semibold text-slate-800 dark:text-slate-200">{name}</p>
                    <p className="text-slate-500">Dopamin Alışveriş Kulübü Üyesi</p>
                  </div>

                  <hr className="border-slate-200 dark:border-slate-700" />

                  {/* Items list */}
                  <div className="space-y-2">
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Satın Alınan Ürünler</p>
                    <div className="space-y-2">
                      {invoiceItems.map((item) => (
                        <div key={item.productId} className="flex justify-between text-xs text-slate-700 dark:text-slate-300">
                          <div>
                            <span className="font-medium">{item.name}</span>
                            <span className="ml-1 text-slate-400">x{item.quantity}</span>
                          </div>
                          <span className="font-mono">{formatPrice(item.total)}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <hr className="border-slate-200 dark:border-slate-700" />

                  {/* Totals */}
                  <div className="space-y-1.5 text-xs text-right">
                    <div className="flex justify-between text-slate-500">
                      <span>Ara Toplam (Taban Fiyat):</span>
                      <span className="font-mono">{formatPrice(baseTotal)}</span>
                    </div>
                    {eventDiff !== 0 && (
                      <div className={`flex justify-between font-medium ${eventDiff < 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-red-500'}`}>
                        <span>{eventDiff < 0 ? 'Kampanya İndirimi:' : 'Ekonomik Kriz Zammı:'}</span>
                        <span className="font-mono">{eventDiff < 0 ? '-' : '+'}{formatPrice(Math.abs(eventDiff))}</span>
                      </div>
                    )}
                    {appliedCoupon && (
                      <div className="flex justify-between text-emerald-500 font-medium">
                        <span>Kupon İndirimi (%{appliedCoupon.discount}):</span>
                        <span className="font-mono">-{formatPrice(discountAmount)}</span>
                      </div>
                    )}
                    <div className="flex justify-between text-slate-500">
                      <span>KDV (Dahil):</span>
                      <span className="font-mono">{formatPrice(0)}</span>
                    </div>
                    <div className="flex justify-between text-slate-500">
                      <span>Kargo:</span>
                      <span className="text-emerald-500 font-medium">ÜCRETSİZ</span>
                    </div>
                    <div className="flex justify-between border-t border-slate-200 pt-1.5 text-sm font-bold text-slate-900 dark:border-slate-700 dark:text-white">
                      <span>Toplam Tutar:</span>
                      <span className="font-mono text-brand-600 dark:text-brand-400">{formatPrice(finalPrice)}</span>
                    </div>
                  </div>

                  <hr className="border-slate-200 dark:border-slate-700" />

                  {/* Payment Details info */}
                  <div className="text-[10px] text-slate-400 text-center">
                    Ödeme Dopamin Pay (Kart sonu: 1923) yöntemiyle kredi bakiyesinden tahsil edilmiştir. Fatura elektronik olarak düzenlenmiştir.
                  </div>
                </div>
              </div>

              {/* Action Finish */}
              <button
                onClick={handleFinish}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-brand-500 py-3 font-bold text-white transition-colors hover:bg-brand-600 text-sm"
              >
                Tamamla ve Kargo Takibine Git <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
