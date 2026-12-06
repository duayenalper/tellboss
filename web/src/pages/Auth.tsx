import { useEffect, useMemo, useState, type FormEvent } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { Reveal } from '../components/Reveal'
import { Seo } from '../components/Seo'
import { CONTACT_EMAIL, serviceCatalog, type PlanId } from '../data/site'

const packageMeta: Record<
  PlanId,
  { label: string; title: string; lede: string; mailLabel: string; defaultServices: string[] }
> = {
  standart: {
    label: 'Menü · ücretsiz',
    title: 'Ücretsiz dijital menü başvurusu',
    lede: 'Kafe veya otel: PDF’yi kart menüye çevirin, masa/oda QR menü-only yayınlayın. İndirip mailinize ekleyin — yayınlamayı biz tamamlarız.',
    mailLabel: 'Standart (ücretsiz)',
    defaultServices: ['digital-menu', 'menu-digitizer', 'table-qr', 'room-qr', 'guest-request'],
  },
  plus: {
    label: 'Plus · seviye 1',
    title: 'Plus başvurusu',
    lede: 'Kafe: masa/kasa sipariş + tahta. Otel: oda istek kataloğu + departman kuyruğu. Menü dosyanız varsa ekleyin.',
    mailLabel: 'Plus (ücretli · seviye 1)',
    defaultServices: [
      'digital-menu',
      'menu-digitizer',
      'table-qr',
      'table-order',
      'pos-qr-order',
      'order-board',
      'guest-request',
      'dept-routing',
      'room-qr',
      'room-requests',
      'housekeeping',
    ],
  },
  premium: {
    label: 'Premium · seviye 2',
    title: 'Premium başvurusu',
    lede: 'Plus + otel portalı / oda servisi; kafede sold-out, günün fırsatı, garson, sezon menüsü, masa etiketleri, tam marka. Menü dosyanız varsa ekleyin.',
    mailLabel: 'Premium (ücretli · seviye 2)',
    defaultServices: serviceCatalog.map((s) => s.id),
  },
}

function parsePackage(raw: string | null, mode: 'giris' | 'kayit'): PlanId {
  if (raw === 'standart' || raw === 'plus' || raw === 'premium') return raw
  return mode === 'kayit' ? 'standart' : 'plus'
}

export function Auth({ mode }: { mode: 'giris' | 'kayit' }) {
  const [params] = useSearchParams()
  const [pkg, setPkg] = useState<PlanId>(() => parsePackage(params.get('paket'), mode))
  const [venueType, setVenueType] = useState<'kafe' | 'otel' | 'ikisi'>('kafe')
  const [name, setName] = useState('')
  const [business, setBusiness] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [city, setCity] = useState('')
  const [note, setNote] = useState('')
  const [selected, setSelected] = useState<Set<string>>(
    () => new Set(packageMeta[parsePackage(params.get('paket'), mode)].defaultServices),
  )

  const meta = packageMeta[pkg]

  useEffect(() => {
    const next = parsePackage(params.get('paket'), mode)
    setPkg(next)
    setSelected(new Set(packageMeta[next].defaultServices))
  }, [params, mode])

  function choosePackage(next: PlanId) {
    setPkg(next)
    setSelected(new Set(packageMeta[next].defaultServices))
  }

  const groups = useMemo(() => {
    const map = new Map<string, typeof serviceCatalog>()
    for (const item of serviceCatalog) {
      const list = map.get(item.group) ?? []
      list.push(item)
      map.set(item.group, list)
    }
    return [...map.entries()]
  }, [])

  function toggleService(id: string) {
    setSelected((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  function onSubmit(e: FormEvent) {
    e.preventDefault()
    const chosen = serviceCatalog.filter((s) => selected.has(s.id)).map((s) => s.label)
    const removed = serviceCatalog.filter((s) => !selected.has(s.id)).map((s) => s.label)
    const body = [
      `Paket: ${meta.mailLabel}`,
      `İşletme tipi: ${venueType}`,
      `Yetkili: ${name}`,
      `İşletme: ${business}`,
      `E-posta: ${email}`,
      `Telefon: ${phone || '—'}`,
      `Şehir: ${city || '—'}`,
      '',
      'İstenen hizmetler:',
      ...chosen.map((l) => `• ${l}`),
      '',
      removed.length ? 'Çıkarılanlar:' : '',
      ...removed.map((l) => `• ${l}`),
      '',
      `Not: ${note || '—'}`,
      '',
      'Menü: menü aracından indirdiğiniz menü dosyasını ekleyin. Ham PDF gerekmez.',
    ]
      .filter(Boolean)
      .join('\n')

    const subject = encodeURIComponent(`TellBoss ${meta.mailLabel} başvuru — ${business || name}`)
    const href = `mailto:${CONTACT_EMAIL}?subject=${subject}&body=${encodeURIComponent(body)}`
    window.location.href = href
  }

  return (
    <section className="section auth auth--wide">
      <Seo title={meta.title} />
      <div className="container auth__card auth__card--wide">
        <Reveal>
          <p className="wordmark">
            Tell<span>Boss</span>
          </p>
          <h1 className="display display-lg">{meta.title}</h1>
          <p className="lede">{meta.lede}</p>

          <div className="package-toggle package-toggle--three" role="group" aria-label="Paket">
            {(['standart', 'plus', 'premium'] as const).map((id) => (
              <button
                key={id}
                type="button"
                className={pkg === id ? 'is-on' : ''}
                onClick={() => choosePackage(id)}
              >
                {packageMeta[id].label}
              </button>
            ))}
          </div>

          <form className="auth__form" onSubmit={onSubmit}>
            <fieldset className="auth__fieldset">
              <legend>İşletme tipi</legend>
              <div className="chip-select">
                {(
                  [
                    ['kafe', 'Kafe / pastane'],
                    ['otel', 'Otel / pansiyon'],
                    ['ikisi', 'İkisi'],
                  ] as const
                ).map(([id, label]) => (
                  <button
                    key={id}
                    type="button"
                    className={venueType === id ? 'is-on' : ''}
                    onClick={() => setVenueType(id)}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </fieldset>

            <label>
              Yetkili ad soyad
              <input value={name} onChange={(e) => setName(e.target.value)} required autoComplete="name" />
            </label>
            <label>
              İşletme adı
              <input
                value={business}
                onChange={(e) => setBusiness(e.target.value)}
                required
                autoComplete="organization"
              />
            </label>
            <label>
              E-posta
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                autoComplete="email"
              />
            </label>
            <label>
              Telefon
              <input value={phone} onChange={(e) => setPhone(e.target.value)} autoComplete="tel" />
            </label>
            <label>
              Şehir
              <input value={city} onChange={(e) => setCity(e.target.value)} />
            </label>

            <fieldset className="auth__fieldset">
              <legend>İstediğiniz hizmetler</legend>
              <p className="auth__hint">Varsayılan hepsi seçili — ihtiyacınız olmayanı çıkarın.</p>
              {groups.map(([group, items]) => (
                <div key={group} className="service-group">
                  <p className="service-group__title">{group}</p>
                  <ul className="service-list">
                    {items.map((item) => {
                      const on = selected.has(item.id)
                      return (
                        <li key={item.id}>
                          <button
                            type="button"
                            className={`service-chip ${on ? 'is-on' : 'is-off'}`}
                            onClick={() => toggleService(item.id)}
                            aria-pressed={on}
                          >
                            <span>{item.label}</span>
                            <span aria-hidden="true">{on ? '✓' : '×'}</span>
                          </button>
                        </li>
                      )
                    })}
                  </ul>
                </div>
              ))}
            </fieldset>

            <label>
              Not
              <textarea value={note} onChange={(e) => setNote(e.target.value)} rows={3} />
            </label>

            <button type="submit" className="btn btn--primary">
              Gönder — {CONTACT_EMAIL}
            </button>
          </form>

          <p className="auth__note">
            Üyelik açılmaz. Gönder, e-posta uygulamanızı açar; başvuru {CONTACT_EMAIL} adresine iletilir. Menüyü{' '}
            <Link to="/menu-araci">menü aracından</Link> indirip mailinize ekleyin.
          </p>
          <p className="center-note">
            <Link to="/menu-araci">Menü aracı</Link>
            {' · '}
            <Link to="/fiyatlandirma">Fiyatlandırma</Link>
            {' · '}
            <Link to="/demo">Demo</Link>
          </p>
        </Reveal>
      </div>
    </section>
  )
}
