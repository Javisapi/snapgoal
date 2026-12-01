import { useState, useEffect } from 'react'
import { registerPushSW, requestPermissionAndSubscribe } from '../lib/pushNotifications'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import { supabase } from '../lib/supabase'
import { useSearchParams } from 'react-router-dom'
import ProtectAccount, { useShouldShowProtect, ProtectedBadge } from '../components/ProtectAccount'
import { useTrackPresence, usePresenceMap } from '../hooks/usePresence'
import { useTranslation } from '../contexts/LanguageContext'
import { PageTransition } from '../motion/motion.jsx'

async function deleteAccount(playerId) {
  await supabase.from('plays').delete().eq('player_id', playerId)
  await supabase.from('matchmaking_queue').delete().eq('player_id', playerId)
  await supabase.from('matches').delete().or(`player1_id.eq.${playerId},player2_id.eq.${playerId}`)
  await supabase.from('players').delete().eq('id', playerId)
  await supabase.auth.signOut()
  Object.keys(sessionStorage).forEach(k => sessionStorage.removeItem(k))
}

const AV_COLORS = ['#25E0A3', '#FF5577', '#8B7CF6', '#F5A623', '#4EA8FF', '#2DD4BF']
function colorFor(name) {
  let h = 0
  for (const c of (name || '')) h = (h * 31 + c.charCodeAt(0)) >>> 0
  return AV_COLORS[h % AV_COLORS.length]
}
function initials(name) {
  return (name || '?').trim().slice(0, 1).toUpperCase()
}
function dayKey(offset = 0) {
  const d = new Date()
  d.setDate(d.getDate() - offset)
  return d.toLocaleDateString('en-CA', { timeZone: 'Europe/Madrid' })
}
function matchDayKey(playedAt) {
  return new Date(playedAt + 'Z').toLocaleDateString('en-CA', { timeZone: 'Europe/Madrid' })
}
function matchTime(playedAt) {
  return new Date(playedAt + 'Z').toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit', timeZone: 'Europe/Madrid' })
}

export default function Home() {
  const { player, loading, registerPlayer, refreshPlayer } = useAuth()
  const { lang, toggleLang, t } = useTranslation()
  const [username, setUsername] = useState('')
  const [streak, setStreak] = useState(0)
  const [pendingDuels, setPendingDuels] = useState(0)
  const [skills, setSkills] = useState({ sniper: 0, glove: 0, hog: 0 })
  const [recentMatches, setRecentMatches] = useState([])
  const [feedFilter, setFeedFilter] = useState('hoy')
  const [showYou, setShowYou] = useState(false)
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false)
  const [deleteConfirmName, setDeleteConfirmName] = useState('')
  const [deleting, setDeleting] = useState(false)
  const [showInstall, setShowInstall] = useState(false)
  const [showRegisterInfo, setShowRegisterInfo] = useState(false)
  const [onlineCount, setOnlineCount] = useState(0)
  const [showProtect, setShowProtect] = useState(false)
  const [showRecover, setShowRecover] = useState(false)
  const [recoverEmail, setRecoverEmail] = useState('')
  const [recoverSent, setRecoverSent] = useState(false)
  const [recoverError, setRecoverError] = useState('')
  const [recoverLoading, setRecoverLoading] = useState(false)
  const [recoverCode, setRecoverCode] = useState('')
  const [recoverCodeError, setRecoverCodeError] = useState('')
  const [recoverCodeLoading, setRecoverCodeLoading] = useState(false)
  usePresenceMap((map) => setOnlineCount(Object.keys(map).length))
  useTrackPresence(player?.id, 'idle')

  useEffect(() => {
    if (!player?.id) return
    supabase.from('daily_streaks').select('current_streak').eq('player_id', player.id).single()
      .then(({ data }) => { if (data) setStreak(data.current_streak) })
    supabase.rpc('get_my_duels', { p_player_id: player.id })
      .then(({ data }) => {
        if (data) setPendingDuels(data.filter(d => d.role === 'received' && d.status === 'pending').length)
      })
    supabase.from('player_items').select('item_type,stock').eq('player_id', player.id)
      .then(({ data }) => {
        if (data) {
          const sniper = data.find(i => i.item_type === 'pro_shooter')?.stock || 0
          const glove = data.find(i => i.item_type === 'golden_glove')?.stock || 0
          const hog = data.find(i => i.item_type === 'hand_of_god')?.stock || 0
          setSkills({ sniper, glove, hog })
        }
      })
    supabase.rpc('get_match_record', { p_player_id: player.id })
      .then(({ data }) => { if (data) setRecentMatches(data) })
  }, [player?.id])

  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const joinCode = searchParams.get('join')
  const openProtect = searchParams.get('protect')

  useEffect(() => {
    if (player) {
      requestPermissionAndSubscribe(supabase, player.id)
      if (useShouldShowProtect(player) || openProtect) setShowProtect(true)
    }
  }, [player])

  const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent)
  const isAndroid = /Android/.test(navigator.userAgent)

  useEffect(() => {
    const channel = supabase.channel('online-users', {
      config: { presence: { key: Math.random().toString(36).slice(2) } }
    })
    channel
      .on('presence', { event: 'sync' }, () => {
        const state = channel.presenceState()
        setOnlineCount(Object.keys(state).length)
      })
      .subscribe(async (status) => {
        if (status === 'SUBSCRIBED') {
          await channel.track({ online_at: new Date().toISOString() })
        }
      })
    return () => supabase.removeChannel(channel)
  }, [])

  async function handleRegister() {
    const name = username.trim()
    if (!name) { setError(t('home_err_empty')); return }
    if (name.length < 3) { setError(t('home_err_min')); return }
    if (name.length > 20) { setError(t('home_err_max')); return }
    if (!/^[a-zA-Z0-9_]+$/.test(name)) { setError(t('home_err_chars')); return }
    setSaving(true)
    setError('')
    const { player: newPlayer, error: authError } = await registerPlayer(name)
    if (authError) { setError(authError); setSaving(false); return }
    navigate('/tutorial')
  }

  useEffect(() => {
    if (joinCode && player) {
      navigate('/leagues?join=' + joinCode)
    }
  }, [joinCode, player])

  useEffect(() => {
    const onVerified = () => { if (refreshPlayer) refreshPlayer() }
    window.addEventListener('player_verified', onVerified)
    return () => window.removeEventListener('player_verified', onVerified)
  }, [])

  useEffect(() => {
    if (!player) return
    registerPushSW()
    const asked = localStorage.getItem('push_asked_' + player.id)
    if (!asked) {
      setTimeout(async () => {
        await requestPermissionAndSubscribe(supabase, player.id)
        localStorage.setItem('push_asked_' + player.id, '1')
      }, 3000)
    }
  }, [player])

  async function handleRecover() {
    const trimmed = recoverEmail.trim().toLowerCase()
    if (!trimmed || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      setRecoverError(t('home_recover_invalid_email'))
      return
    }
    setRecoverLoading(true)
    setRecoverError('')
    const { error } = await supabase.auth.signInWithOtp({
      email: trimmed,
      options: { emailRedirectTo: 'https://snapgoal.vercel.app/verify', shouldCreateUser: false }
    })
    setRecoverLoading(false)
    if (error) {
      setRecoverError(t('home_recover_not_found'))
      return
    }
    setRecoverSent(true)
  }

  async function handleVerifyCode() {
    const code = recoverCode.trim()
    if (code.length !== 8) {
      setRecoverCodeError(t('home_recover_code_err_length'))
      return
    }
    setRecoverCodeLoading(true)
    setRecoverCodeError('')
    const { error } = await supabase.auth.verifyOtp({
      email: recoverEmail.trim().toLowerCase(),
      token: code,
      type: 'email',
    })
    setRecoverCodeLoading(false)
    if (error) {
      setRecoverCodeError(t('home_recover_code_err_invalid'))
      return
    }
    window.location.reload()
  }

  async function handlePlay() {
    const { data: { session } } = await supabase.auth.getSession()
    if (session && player) {
      sessionStorage.setItem('player_' + session.user.id, JSON.stringify(player))
      navigate('/queue')
    }
  }

  async function handleDeleteAccount() {
    if (!player) return
    setDeleting(true)
    await deleteAccount(player.id)
    setDeleting(false)
    setShowDeleteConfirm(false)
    setDeleteConfirmName('')
    window.location.reload()
  }

  function handleInvite() {
    const text = t('home_invite_text')
    window.open('https://wa.me/?text=' + encodeURIComponent(text), '_blank')
  }

  if (loading) return (
    <div style={styles.container}>
      <div style={styles.wordmark}>SnapGoal</div>
    </div>
  )

  if (player) {
    const todayK = dayKey(0)
    const yestK = dayKey(1)
    const wantK = feedFilter === 'hoy' ? todayK : yestK
    const feed = recentMatches.filter(m => matchDayKey(m.played_at) === wantK)

    return (
      <PageTransition style={styles.appShell}>
        {showDeleteConfirm && (
          <div style={styles.overlay}>
            <div style={styles.modal}>
              <p style={styles.modalTitle}>{t('home_delete_account')}</p>
              <p style={styles.modalText}>{t('home_delete_warning')}</p>
              <p style={styles.modalText}>{t('home_delete_confirm_prompt')}</p>
              <input
                style={{ ...styles.input, marginBottom: '0.75rem' }}
                type="text"
                placeholder={player?.username}
                value={deleteConfirmName}
                onChange={e => setDeleteConfirmName(e.target.value.toLowerCase())}
              />
              <button style={{ ...styles.btnConfirmDelete, opacity: deleteConfirmName === player?.username ? 1 : 0.3 }} onClick={handleDeleteAccount} disabled={deleting || deleteConfirmName !== player?.username}>
                {deleting ? t('home_deleting') : t('home_delete_confirm_btn')}
              </button>
              <button style={styles.btnCancelDelete} onClick={() => { setShowDeleteConfirm(false); setDeleteConfirmName('') }}>{t('home_cancel')}</button>
            </div>
          </div>
        )}

        {showInstall && (
          <div style={styles.overlay}>
            <div style={styles.modal}>
              <p style={styles.modalTitle}>{t('home_install_title')}</p>
              {isIOS ? (
                <>
                  <p style={styles.modalText}>{t('home_install_ios_intro')}</p>
                  <div style={styles.installStep}><span style={styles.installNum}>1</span><p style={styles.installText}>{t('home_install_ios_step1')}</p></div>
                  <div style={styles.installStep}><span style={styles.installNum}>2</span><p style={styles.installText}>{t('home_install_select')} <strong style={{ color: '#fff' }}>{t('home_install_add_home')}</strong></p></div>
                  <div style={styles.installStep}><span style={styles.installNum}>3</span><p style={styles.installText}>{t('home_install_tap')} <strong style={{ color: '#fff' }}>{t('home_install_add_word')}</strong> {t('home_install_done_suffix')}</p></div>
                </>
              ) : (
                <>
                  <p style={styles.modalText}>{t('home_install_android_intro')}</p>
                  <div style={styles.installStep}><span style={styles.installNum}>1</span><p style={styles.installText}>{t('home_install_tap_the')} <strong style={{ color: '#fff' }}>{t('home_install_three_dots')}</strong> {t('home_install_in_browser_bar')}</p></div>
                  <div style={styles.installStep}><span style={styles.installNum}>2</span><p style={styles.installText}>{t('home_install_select')} <strong style={{ color: '#fff' }}>{t('home_install_add_home')}</strong></p></div>
                  <div style={styles.installStep}><span style={styles.installNum}>3</span><p style={styles.installText}>{t('home_install_confirm')} {t('home_install_done_suffix')}</p></div>
                </>
              )}
              <button style={styles.btnCancelDelete} onClick={() => setShowInstall(false)}>{t('home_close')}</button>
            </div>
          </div>
        )}

        {showProtect && !player?.email_verified && (
          <div style={styles.overlay}>
            <div style={styles.protectModal}>
              <ProtectAccount player={player} onDone={() => setShowProtect(false)} onDismiss={() => setShowProtect(false)} inline={true} />
            </div>
          </div>
        )}

        {showYou && (
          <div style={styles.sheetOverlay} onClick={() => setShowYou(false)}>
            <div style={styles.sheet} onClick={e => e.stopPropagation()}>
              <div style={styles.sheetGrip} />
              <div style={styles.youHead}>
                <div style={{ ...styles.avatarLg, background: '#25E0A3' }}>{initials(player.username)}</div>
                <div style={{ minWidth: 0 }}>
                  <div style={styles.youNameRow}>
                    <span style={styles.youName}>{player.username}</span>
                    {player?.email_verified && <ProtectedBadge />}
                  </div>
                  <div style={styles.youMeta}>{player.matches_played} {t('home_matches')} · {player.matches_won}{t('home_wl_win_abbr')} {player.matches_lost}{t('home_wl_loss_abbr')}</div>
                </div>
              </div>
              <div style={styles.youStats}>
                <div style={styles.youStat}><span style={styles.youStatNum}>{player.xp_rating || 1500}</span><span style={styles.youStatLbl}>{t('home_xp')}</span></div>
                <div style={styles.youStat}><span style={styles.youStatNum}>{player.total_points}</span><span style={styles.youStatLbl}>{t('home_league_points')}</span></div>
                <div style={styles.youStat}><span style={styles.youStatNum}>{skills.sniper + skills.glove + skills.hog}</span><span style={styles.youStatLbl}>{t('home_skills')}</span></div>
              </div>
              <div style={styles.youList}>
                <button style={styles.youRow} onClick={() => navigate('/academy')}>{t('home_academy')}<span style={styles.youChev}>›</span></button>
                <button style={styles.youRow} onClick={() => navigate('/missions')}>{t('home_locker_room')}{streak > 0 && <span style={styles.youStreak}>{streak} {t('home_streak_suffix')}</span>}<span style={styles.youChev}>›</span></button>
                <button style={styles.youRow} onClick={() => navigate('/skills')}>{t('home_skills')}<span style={styles.youChev}>›</span></button>
                <button style={styles.youRow} onClick={() => navigate('/rules')}>{t('home_rules')}<span style={styles.youChev}>›</span></button>
                <button style={styles.youRow} onClick={() => navigate('/tutorial')}>{t('home_how_to_play')}<span style={styles.youChev}>›</span></button>
                <button style={styles.youRow} onClick={handleInvite}>{t('home_invite')}<span style={styles.youChev}>›</span></button>
              </div>
              <div style={styles.youList}>
                <button style={styles.youRow} onClick={toggleLang}>{t('home_language')}<span style={styles.youValue}>{lang === 'es' ? 'Español' : 'English'}</span></button>
                <button style={styles.youRow} onClick={() => { setShowYou(false); setShowInstall(true) }}>{t('home_install_app')}<span style={styles.youChev}>›</span></button>
                {!player?.email_verified && <button style={styles.youRow} onClick={() => { setShowYou(false); setShowProtect(true) }}>{t('home_protect_account')}<span style={{ ...styles.youValue, color: '#25E0A3' }}>{t('home_recommended')}</span></button>}
              </div>
              <button style={styles.youDelete} onClick={() => { setShowYou(false); setShowDeleteConfirm(true) }}>{t('home_delete_account')}</button>
            </div>
          </div>
        )}

        <div style={styles.scroll}>
          <div style={styles.hero}>
            <div style={styles.heroTop}>
              <div style={styles.brand}>
                <span style={styles.brandMark}>
                  <svg viewBox="0 0 24 24" width="16" height="16" fill="none"><circle cx="12" cy="12" r="9" stroke="#04120C" strokeWidth="2" /><path d="M12 7l3.2 2.3-1.2 3.8h-4L8.8 9.3z" fill="#04120C" /></svg>
                </span>
                <span style={styles.brandName}>SnapGoal</span>
              </div>
              <button style={styles.ligasPill} onClick={() => navigate('/leagues')}>
                <svg viewBox="0 0 24 24" width="15" height="15" fill="none"><path d="M12 3l7 3v5c0 4.5-3 7.5-7 9-4-1.5-7-4.5-7-9V6z" stroke="#CFEFE2" strokeWidth="1.6" strokeLinejoin="round" /></svg>
                {t('home_my_leagues')}
              </button>
            </div>

            <button style={styles.buscar} onClick={handlePlay}>
              <span style={styles.buscarIcon}>
                <svg viewBox="0 0 24 24" width="22" height="22" fill="none"><circle cx="11" cy="11" r="7" stroke="#04120C" strokeWidth="2.2" /><path d="M20 20l-3.2-3.2" stroke="#04120C" strokeWidth="2.2" strokeLinecap="round" /></svg>
              </span>
              <span style={styles.buscarTexts}>
                <span style={styles.buscarTitle}>{t('home_buscar')}</span>
                <span style={styles.buscarSub}>{t('home_matchmaking')} · {onlineCount || 1} {t('home_online')}</span>
              </span>
              <span style={styles.buscarChev}>›</span>
            </button>

            <div style={styles.seg}>
              <button style={{ ...styles.segBtn, ...(feedFilter === 'hoy' ? styles.segOn : {}) }} onClick={() => setFeedFilter('hoy')}>{t('home_hoy')}</button>
              <button style={{ ...styles.segBtn, ...(feedFilter === 'ayer' ? styles.segOn : {}) }} onClick={() => setFeedFilter('ayer')}>{t('home_ayer')}</button>
            </div>
          </div>

          <div style={styles.feed}>
            {pendingDuels > 0 && (
              <button style={styles.duelCta} onClick={() => navigate('/duels')}>
                <span style={styles.duelDot} />
                <span style={styles.duelCtaText}>{t('home_you_have')} {pendingDuels} {pendingDuels === 1 ? t('home_duel_pending_one') : t('home_duel_pending_many')}</span>
                <span style={styles.buscarChev}>›</span>
              </button>
            )}

            <div style={styles.secHead}>
              <span style={styles.secTitle}>{feedFilter === 'hoy' ? t('home_matches_today') : t('home_matches_yesterday')}</span>
              <button style={styles.secLink} onClick={() => navigate('/ranking')}>{t('home_history')}</button>
            </div>

            {feed.length === 0 ? (
              <div style={styles.empty}>
                <p style={styles.emptyTitle}>{feedFilter === 'hoy' ? t('home_empty_today') : t('home_empty_yesterday')}</p>
                <p style={styles.emptySub}>{t('home_empty_sub')}</p>
                <button style={styles.emptyBtn} onClick={handlePlay}>{t('home_play_now')}</button>
              </div>
            ) : (
              feed.map((m, i) => {
                const meWon = m.won
                return (
                  <div key={i} style={styles.card}>
                    <div style={styles.cardHead}>
                      <span style={styles.cardTag}>RANKED</span>
                      <span style={{ ...styles.cardResult, color: meWon ? '#25E0A3' : '#FF5577' }}>{meWon ? t('home_result_win') : t('home_result_loss')} · {matchTime(m.played_at)}</span>
                    </div>
                    <div style={styles.cardRow}>
                      <div style={styles.cardPlayer}>
                        <span style={{ ...styles.avatar, background: '#25E0A3' }}>{initials(player.username)}</span>
                        <div style={{ minWidth: 0 }}>
                          <div style={styles.cardName}>{player.username}</div>
                          <div style={styles.cardSub}>{t('home_you')}</div>
                        </div>
                      </div>
                      <span style={{ ...styles.cardScore, color: meWon ? '#fff' : 'rgba(255,255,255,0.45)' }}>{m.my_score}</span>
                    </div>
                    <div style={styles.cardRow}>
                      <div style={styles.cardPlayer}>
                        <span style={{ ...styles.avatar, background: colorFor(m.opponent_username) }}>{initials(m.opponent_username)}</span>
                        <div style={{ minWidth: 0 }}>
                          <div style={styles.cardName}>{m.opponent_username}</div>
                          <div style={styles.cardSub}>{t('home_rival')}</div>
                        </div>
                      </div>
                      <span style={{ ...styles.cardScore, color: !meWon ? '#fff' : 'rgba(255,255,255,0.45)' }}>{m.opp_score}</span>
                    </div>
                  </div>
                )
              })
            )}
          </div>
        </div>

        <nav style={styles.tabbar}>
          <button style={styles.tab} onClick={() => setFeedFilter('hoy')}>
            <svg viewBox="0 0 24 24" width="22" height="22" fill="none"><rect x="4" y="5" width="16" height="16" rx="3" stroke="#25E0A3" strokeWidth="1.8" /><path d="M4 9h16M8 3v4M16 3v4" stroke="#25E0A3" strokeWidth="1.8" strokeLinecap="round" /></svg>
            <span style={{ ...styles.tabLbl, color: '#25E0A3' }}>{t('nav_today')}</span>
          </button>
          <button style={styles.tab} onClick={() => navigate('/duels')}>
            <svg viewBox="0 0 24 24" width="22" height="22" fill="none"><path d="M14 4h4v4L8 18H4v-4z" stroke="rgba(255,255,255,0.55)" strokeWidth="1.7" strokeLinejoin="round" /><path d="M10 4H6v4l10 10h4v-4" stroke="rgba(255,255,255,0.55)" strokeWidth="1.7" strokeLinejoin="round" /></svg>
            <span style={styles.tabLbl}>{t('nav_compete')}</span>
            {pendingDuels > 0 && <span style={styles.tabBadge}>{pendingDuels}</span>}
          </button>
          <button style={styles.tabPlay} onClick={handlePlay}>
            <span style={styles.tabPlayDisc}>
              <svg viewBox="0 0 24 24" width="24" height="24" fill="none"><circle cx="12" cy="12" r="9" stroke="#04120C" strokeWidth="2" /><circle cx="12" cy="12" r="3.4" fill="#04120C" /></svg>
            </span>
            <span style={{ ...styles.tabLbl, color: '#25E0A3' }}>{t('nav_play')}</span>
          </button>
          <button style={styles.tab} onClick={() => navigate('/ranking')}>
            <svg viewBox="0 0 24 24" width="22" height="22" fill="none"><rect x="4" y="13" width="4" height="7" rx="1.2" stroke="rgba(255,255,255,0.55)" strokeWidth="1.7" /><rect x="10" y="8" width="4" height="12" rx="1.2" stroke="rgba(255,255,255,0.55)" strokeWidth="1.7" /><rect x="16" y="4" width="4" height="16" rx="1.2" stroke="rgba(255,255,255,0.55)" strokeWidth="1.7" /></svg>
            <span style={styles.tabLbl}>{t('nav_ranking')}</span>
          </button>
          <button style={styles.tab} onClick={() => setShowYou(true)}>
            <svg viewBox="0 0 24 24" width="22" height="22" fill="none"><circle cx="12" cy="8" r="4" stroke="rgba(255,255,255,0.55)" strokeWidth="1.7" /><path d="M5 20c0-3.6 3.1-6 7-6s7 2.4 7 6" stroke="rgba(255,255,255,0.55)" strokeWidth="1.7" strokeLinecap="round" /></svg>
            <span style={styles.tabLbl}>{t('nav_you')}</span>
          </button>
        </nav>
      </PageTransition>
    )
  }

  return (
    <div style={styles.container}>
      <div style={styles.top}>
        <div style={styles.topRow}>
          <div>
            <div style={styles.wordmark}>SnapGoal</div>
            <div style={styles.wordmarkLine} />
          </div>
          <div style={styles.topBtns}>
            <div style={{ display: 'flex', gap: '0.4rem' }}>
              {onlineCount > 0 && (
                <div style={styles.onlineBadge}>
                  <div style={styles.onlineDot} />
                  <span style={styles.onlineText}>{onlineCount} {t('home_online')}</span>
                </div>
              )}
              <button style={styles.topBtn} onClick={toggleLang}>{lang === 'es' ? 'EN' : 'ES'}</button>
            </div>
            <button style={styles.topBtn} onClick={() => setShowInstall(true)}>{t('home_install')}</button>
          </div>
        </div>
        <p style={styles.tagline}>{t('home_tagline')}</p>
      </div>

      <div style={styles.registerSection}>
        <p style={styles.registerLabel}>{t('home_register_label')}</p>
        <input
          style={styles.input}
          type="text"
          placeholder={t('home_register_placeholder')}
          value={username}
          onChange={e => setUsername(e.target.value.toLowerCase())}
          onKeyDown={e => e.key === 'Enter' && handleRegister()}
          maxLength={20}
          autoCapitalize="none"
          autoCorrect="off"
          autoComplete="off"
        />
        <p style={styles.inputHint}>{t('home_register_hint')}</p>
        {error && <p style={styles.error}>{error}</p>}
      </div>

      <div style={styles.actions}>
        <button style={styles.btnPrimary} onClick={handleRegister} disabled={saving}>
          {saving ? t('home_creating') : t('home_start_playing')}
        </button>
        <button style={styles.btnSecondary} onClick={() => navigate('/ranking')}>{t('home_ranking')}</button>
        <button style={styles.btnSecondary} onClick={() => navigate('/leagues')}>{t('home_my_leagues')}</button>
        <button style={styles.btnSecondary} onClick={() => navigate('/rules')}>{t('home_rules')}</button>
        <button style={styles.btnGhost} onClick={() => setShowRegisterInfo(true)}>{t('home_create_profile_q')}</button>
        <button style={{ ...styles.btnGhost, color: 'rgba(37,224,163,0.5)' }} onClick={() => setShowRecover(true)}>{t('home_recover_link')}</button>
      </div>

      {showRegisterInfo && (
        <div style={styles.overlay}>
          <div style={styles.modal}>
            <p style={styles.modalTitle}>{t('home_register_info_title')}</p>
            <p style={styles.modalText}>{t('home_register_info_desc')}</p>
            <div style={styles.registerInfoList}>
              <div style={styles.registerInfoRow}><span style={styles.registerInfoDot} /><p style={styles.registerInfoText}>{t('home_register_info_1')}</p></div>
              <div style={styles.registerInfoRow}><span style={styles.registerInfoDot} /><p style={styles.registerInfoText}>{t('home_register_info_2')}</p></div>
              <div style={styles.registerInfoRow}><span style={styles.registerInfoDot} /><p style={styles.registerInfoText}>{t('home_register_info_3')}</p></div>
              <div style={styles.registerInfoRow}><span style={styles.registerInfoDot} /><p style={styles.registerInfoText}>{t('home_register_info_4')}</p></div>
            </div>
            <button style={styles.btnPrimary} onClick={() => setShowRegisterInfo(false)}>{t('home_start_button')}</button>
          </div>
        </div>
      )}

      {showRecover && (
        <div style={styles.overlay}>
          <div style={styles.modal}>
            {recoverSent ? (
              <>
                <p style={styles.modalTitle}>{t('home_recover_sent_title')}</p>
                <p style={styles.modalText}>{t('home_recover_sent_desc_pre')} <strong style={{ color: '#fff' }}>{recoverEmail}</strong>{t('home_recover_sent_desc_post')}</p>
                <input
                  style={{ ...styles.input, marginBottom: '0.75rem', textAlign: 'center', fontSize: '1.3rem', letterSpacing: '4px' }}
                  type="text"
                  inputMode="numeric"
                  maxLength={8}
                  placeholder="00000000"
                  value={recoverCode}
                  onChange={e => setRecoverCode(e.target.value.replace(/\D/g, '').slice(0, 8))}
                  onKeyDown={e => e.key === 'Enter' && handleVerifyCode()}
                />
                {recoverCodeError && <p style={{ fontSize: '0.8rem', color: '#ff4444', margin: '0 0 0.5rem' }}>{recoverCodeError}</p>}
                <button style={styles.btnPrimary} onClick={handleVerifyCode} disabled={recoverCodeLoading}>
                  {recoverCodeLoading ? t('home_recover_verifying') : t('home_recover_access')}
                </button>
                <button style={styles.btnCancelDelete} onClick={() => { setShowRecover(false); setRecoverSent(false); setRecoverEmail(''); setRecoverCode(''); setRecoverCodeError('') }}>{t('home_close')}</button>
              </>
            ) : (
              <>
                <p style={styles.modalTitle}>{t('home_recover_title')}</p>
                <p style={styles.modalText}>{t('home_recover_desc')}</p>
                <input
                  style={{ ...styles.input, marginBottom: '0.75rem' }}
                  type="email"
                  placeholder={t('home_recover_email_placeholder')}
                  value={recoverEmail}
                  onChange={e => setRecoverEmail(e.target.value.toLowerCase())}
                  onKeyDown={e => e.key === 'Enter' && handleRecover()}
                  autoCapitalize="none"
                  autoCorrect="off"
                />
                {recoverError && <p style={{ fontSize: '0.8rem', color: '#ff4444', margin: 0 }}>{recoverError}</p>}
                <button style={styles.btnPrimary} onClick={handleRecover} disabled={recoverLoading}>
                  {recoverLoading ? t('home_recover_sending') : t('home_recover_send')}
                </button>
                <button style={styles.btnCancelDelete} onClick={() => { setShowRecover(false); setRecoverEmail(''); setRecoverError('') }}>{t('home_cancel')}</button>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  )
}

const styles = {
  container: { height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', padding: '3.5rem 2rem 4rem', background: 'radial-gradient(130% 90% at 50% -10%, #0c241b 0%, #04120C 62%)', fontFamily: "'Archivo',system-ui,sans-serif", position: 'relative' },

  // ---- signed-in app shell ----
  appShell: { height: '100%', position: 'relative', background: '#04120C', fontFamily: "'Archivo',system-ui,sans-serif", overflow: 'hidden' },
  scroll: { position: 'absolute', inset: 0, bottom: '68px', overflowY: 'auto', WebkitOverflowScrolling: 'touch' },
  hero: { background: 'linear-gradient(180deg, #0d5a3f 0%, #0a3d2c 42%, #04120C 100%)', padding: '2.6rem 1.25rem 1.1rem' },
  heroTop: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.1rem' },
  brand: { display: 'flex', alignItems: 'center', gap: '0.5rem' },
  brandMark: { width: '28px', height: '28px', borderRadius: '9px', background: '#25E0A3', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  brandName: { fontFamily: "'Space Grotesk',system-ui,sans-serif", fontSize: '1.6rem', fontWeight: '700', color: '#fff', letterSpacing: '-1px' },
  ligasPill: { display: 'flex', alignItems: 'center', gap: '0.4rem', background: 'rgba(255,255,255,0.1)', border: '1px solid rgba(255,255,255,0.18)', borderRadius: '999px', color: '#EAFBF4', fontSize: '0.82rem', fontWeight: '700', padding: '0.5rem 0.9rem', cursor: 'pointer' },

  buscar: { width: '100%', background: '#25E0A3', border: 'none', borderRadius: '18px', display: 'flex', alignItems: 'center', gap: '0.9rem', cursor: 'pointer', padding: '1.15rem 1.2rem', boxShadow: '0 5px 0 0 #0f9d72', textAlign: 'left' },
  buscarIcon: { flexShrink: 0, display: 'flex' },
  buscarTexts: { display: 'flex', flexDirection: 'column', flex: 1, minWidth: 0 },
  buscarTitle: { fontFamily: "'Space Grotesk',system-ui,sans-serif", fontSize: '1.45rem', fontWeight: '700', color: '#04120C', letterSpacing: '-0.5px', lineHeight: 1.05 },
  buscarSub: { fontSize: '0.82rem', fontWeight: '600', color: 'rgba(4,18,12,0.65)', marginTop: '2px' },
  buscarChev: { fontFamily: "'Space Grotesk',system-ui,sans-serif", fontSize: '1.6rem', fontWeight: '700', color: 'rgba(4,18,12,0.5)', flexShrink: 0 },

  seg: { display: 'flex', gap: '0.4rem', background: 'rgba(0,0,0,0.22)', borderRadius: '12px', padding: '4px', marginTop: '1.1rem' },
  segBtn: { flex: 1, background: 'transparent', border: 'none', borderRadius: '9px', color: 'rgba(255,255,255,0.5)', fontSize: '0.92rem', fontWeight: '700', padding: '0.55rem', cursor: 'pointer' },
  segOn: { background: 'rgba(255,255,255,0.12)', color: '#fff' },

  feed: { padding: '1.25rem 1.25rem 1.5rem', display: 'flex', flexDirection: 'column', gap: '0.7rem' },
  duelCta: { display: 'flex', alignItems: 'center', gap: '0.6rem', width: '100%', background: 'rgba(255,85,119,0.1)', border: '1px solid rgba(255,85,119,0.3)', borderRadius: '14px', padding: '0.85rem 1rem', cursor: 'pointer' },
  duelDot: { width: '8px', height: '8px', borderRadius: '50%', background: '#FF5577', flexShrink: 0 },
  duelCtaText: { flex: 1, textAlign: 'left', fontSize: '0.9rem', fontWeight: '700', color: '#FF8099' },

  secHead: { display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', margin: '0.3rem 0.1rem 0' },
  secTitle: { fontSize: '0.78rem', fontWeight: '700', letterSpacing: '0.8px', textTransform: 'uppercase', color: 'rgba(255,255,255,0.45)' },
  secLink: { background: 'none', border: 'none', color: '#25E0A3', fontSize: '0.8rem', fontWeight: '700', cursor: 'pointer', padding: 0 },

  card: { background: 'rgba(255,255,255,0.035)', border: '1px solid rgba(255,255,255,0.07)', borderRadius: '16px', overflow: 'hidden' },
  cardHead: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0.6rem 0.9rem', borderBottom: '1px solid rgba(255,255,255,0.06)' },
  cardTag: { fontSize: '0.68rem', fontWeight: '800', letterSpacing: '1px', color: 'rgba(255,255,255,0.4)' },
  cardResult: { fontSize: '0.72rem', fontWeight: '700' },
  cardRow: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0.6rem 0.9rem' },
  cardPlayer: { display: 'flex', alignItems: 'center', gap: '0.65rem', minWidth: 0 },
  avatar: { width: '38px', height: '38px', borderRadius: '11px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: "'Space Grotesk',system-ui,sans-serif", fontWeight: '700', fontSize: '1rem', color: '#04120C', flexShrink: 0 },
  cardName: { fontSize: '0.98rem', fontWeight: '700', color: '#fff', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' },
  cardSub: { fontSize: '0.72rem', color: 'rgba(255,255,255,0.35)' },
  cardScore: { fontFamily: "'Space Grotesk',system-ui,sans-serif", fontSize: '2rem', fontWeight: '700', fontVariantNumeric: 'tabular-nums', flexShrink: 0, marginLeft: '0.75rem' },

  empty: { textAlign: 'center', padding: '2.2rem 1rem', background: 'rgba(255,255,255,0.025)', border: '1px solid rgba(255,255,255,0.06)', borderRadius: '16px' },
  emptyTitle: { fontSize: '1rem', fontWeight: '700', color: '#fff', margin: '0 0 0.3rem' },
  emptySub: { fontSize: '0.85rem', color: 'rgba(255,255,255,0.4)', margin: '0 0 1rem', lineHeight: 1.5 },
  emptyBtn: { background: '#25E0A3', color: '#04120C', border: 'none', borderRadius: '11px', padding: '0.7rem 1.4rem', fontSize: '0.9rem', fontWeight: '800', cursor: 'pointer', boxShadow: '0 3px 0 0 #0f9d72' },

  // bottom tab bar
  tabbar: { position: 'absolute', left: 0, right: 0, bottom: 0, height: '68px', background: 'rgba(6,16,11,0.96)', borderTop: '1px solid rgba(255,255,255,0.07)', display: 'flex', alignItems: 'center', justifyContent: 'space-around', paddingBottom: 'env(safe-area-inset-bottom)' },
  tab: { position: 'relative', background: 'none', border: 'none', cursor: 'pointer', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '3px', padding: '0.3rem 0.6rem', flex: 1 },
  tabLbl: { fontSize: '0.64rem', fontWeight: '700', color: 'rgba(255,255,255,0.5)', letterSpacing: '0.2px' },
  tabPlay: { background: 'none', border: 'none', cursor: 'pointer', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '3px', flex: 1, marginTop: '-18px' },
  tabPlayDisc: { width: '52px', height: '52px', borderRadius: '17px', background: '#25E0A3', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 4px 0 0 #0f9d72' },
  tabBadge: { position: 'absolute', top: '0', right: '18%', background: '#FF5577', color: '#fff', borderRadius: '999px', minWidth: '15px', height: '15px', fontSize: '0.58rem', fontWeight: '800', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '0 3px' },

  // "Tú" sheet
  sheetOverlay: { position: 'absolute', inset: 0, background: 'rgba(0,0,0,0.6)', zIndex: 120, display: 'flex', alignItems: 'flex-end' },
  sheet: { width: '100%', maxHeight: '88%', overflowY: 'auto', background: '#0c1813', borderTopLeftRadius: '22px', borderTopRightRadius: '22px', border: '1px solid rgba(255,255,255,0.08)', padding: '0.6rem 1.1rem 1.6rem' },
  sheetGrip: { width: '38px', height: '4px', borderRadius: '2px', background: 'rgba(255,255,255,0.2)', margin: '0.3rem auto 1.1rem' },
  youHead: { display: 'flex', alignItems: 'center', gap: '0.8rem', marginBottom: '1rem' },
  avatarLg: { width: '52px', height: '52px', borderRadius: '15px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: "'Space Grotesk',system-ui,sans-serif", fontWeight: '700', fontSize: '1.4rem', color: '#04120C', flexShrink: 0 },
  youNameRow: { display: 'flex', alignItems: 'center', gap: '0.5rem' },
  youName: { fontFamily: "'Space Grotesk',system-ui,sans-serif", fontSize: '1.3rem', fontWeight: '700', color: '#fff', letterSpacing: '-0.5px' },
  youMeta: { fontSize: '0.8rem', color: 'rgba(255,255,255,0.4)', marginTop: '2px' },
  youStats: { display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '0.5rem', marginBottom: '1.1rem' },
  youStat: { background: 'rgba(255,255,255,0.04)', borderRadius: '13px', padding: '0.75rem 0.5rem', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '2px' },
  youStatNum: { fontFamily: "'Space Grotesk',system-ui,sans-serif", fontSize: '1.3rem', fontWeight: '700', color: '#25E0A3' },
  youStatLbl: { fontSize: '0.64rem', color: 'rgba(255,255,255,0.4)', textAlign: 'center' },
  youList: { background: 'rgba(255,255,255,0.03)', borderRadius: '14px', overflow: 'hidden', marginBottom: '0.8rem' },
  youRow: { display: 'flex', alignItems: 'center', width: '100%', background: 'none', border: 'none', borderBottom: '1px solid rgba(255,255,255,0.05)', color: '#fff', fontSize: '0.95rem', fontWeight: '600', padding: '0.95rem 1rem', cursor: 'pointer', textAlign: 'left' },
  youChev: { marginLeft: 'auto', color: 'rgba(255,255,255,0.3)', fontSize: '1.2rem', fontWeight: '700' },
  youValue: { marginLeft: 'auto', color: 'rgba(255,255,255,0.45)', fontSize: '0.85rem', fontWeight: '700' },
  youStreak: { marginLeft: '0.6rem', fontSize: '0.72rem', fontWeight: '700', color: '#25E0A3' },
  youDelete: { background: 'none', border: 'none', color: 'rgba(255,85,119,0.6)', fontSize: '0.85rem', fontWeight: '600', cursor: 'pointer', width: '100%', padding: '0.6rem' },

  // ---- shared / register ----
  wordmark: { fontFamily: "'Space Grotesk',system-ui,sans-serif", fontSize: '2.8rem', fontWeight: '700', color: '#fff', letterSpacing: '-2px', lineHeight: 1 },
  wordmarkLine: { height: '3px', width: '48px', background: '#FF5577', borderRadius: '2px' },
  tagline: { fontSize: '0.85rem', color: 'rgba(255,255,255,0.25)', letterSpacing: '0.5px', margin: 0 },
  top: { display: 'flex', flexDirection: 'column', gap: '0.75rem' },
  topRow: { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' },
  topBtns: { display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '0.4rem', paddingTop: '0.25rem' },
  topBtn: { background: 'rgba(37,224,163,0.1)', border: '1px solid rgba(37,224,163,0.2)', borderRadius: '8px', color: '#25E0A3', fontSize: '0.72rem', fontWeight: '700', cursor: 'pointer', padding: '5px 10px', letterSpacing: '0.3px' },
  onlineBadge: { display: 'flex', alignItems: 'center', gap: '5px', background: 'rgba(0,220,100,0.08)', border: '1px solid rgba(0,220,100,0.2)', borderRadius: '20px', padding: '4px 10px' },
  onlineDot: { width: '6px', height: '6px', borderRadius: '50%', background: '#00dc64', flexShrink: 0 },
  onlineText: { fontSize: '0.7rem', fontWeight: '700', color: '#00dc64', letterSpacing: '0.3px' },
  registerSection: { display: 'flex', flexDirection: 'column', gap: '0.75rem' },
  registerLabel: { fontSize: '0.8rem', color: 'rgba(255,255,255,0.3)', letterSpacing: '1px', textTransform: 'uppercase', margin: 0 },
  input: { background: 'transparent', border: 'none', borderBottom: '1px solid rgba(255,255,255,0.15)', borderRadius: 0, padding: '0.75rem 0', fontSize: '1.4rem', fontWeight: '700', color: '#fff', outline: 'none', width: '100%', letterSpacing: '-0.5px' },
  inputHint: { fontSize: '0.75rem', color: 'rgba(255,255,255,0.2)', margin: 0 },
  error: { fontSize: '0.85rem', color: '#ff4444', margin: 0 },
  actions: { display: 'flex', flexDirection: 'column', gap: '0.75rem' },
  btnPrimary: { background: '#25E0A3', color: '#04120C', border: 'none', borderRadius: '12px', padding: '1.1rem', fontSize: '1rem', fontWeight: '800', cursor: 'pointer', width: '100%', letterSpacing: '0.5px' },
  btnSecondary: { background: 'transparent', color: 'rgba(255,255,255,0.4)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '12px', padding: '0.9rem', fontSize: '0.9rem', cursor: 'pointer', width: '100%' },
  btnGhost: { background: 'transparent', color: 'rgba(255,80,80,0.4)', border: 'none', padding: '0.5rem', fontSize: '0.8rem', cursor: 'pointer', width: '100%' },
  protectModal: { background: '#1c1c1c', border: '1px solid rgba(37,224,163,0.2)', borderRadius: '20px', padding: '2rem 1.75rem', width: '92%', maxWidth: '480px' },
  installStep: { display: 'flex', alignItems: 'flex-start', gap: '0.75rem', padding: '0.4rem 0' },
  installNum: { width: '22px', height: '22px', borderRadius: '50%', background: '#25E0A3', color: '#04120C', fontSize: '0.75rem', fontWeight: '900', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  installText: { fontSize: '0.85rem', color: 'rgba(255,255,255,0.5)', lineHeight: 1.5, margin: 0 },
  registerInfoList: { display: 'flex', flexDirection: 'column', gap: '0.6rem' },
  registerInfoRow: { display: 'flex', alignItems: 'flex-start', gap: '0.6rem' },
  registerInfoDot: { width: '6px', height: '6px', borderRadius: '50%', background: '#25E0A3', flexShrink: 0, marginTop: '0.4rem' },
  registerInfoText: { fontSize: '0.9rem', color: 'rgba(255,255,255,0.55)', lineHeight: 1.5, margin: 0 },
  overlay: { position: 'absolute', inset: 0, background: 'rgba(0,0,0,0.9)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '2rem', zIndex: 100 },
  modal: { background: '#1a1a1a', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '20px', padding: '1.75rem', display: 'flex', flexDirection: 'column', gap: '1rem', width: '100%' },
  modalTitle: { fontSize: '1.1rem', fontWeight: '700', color: '#fff', margin: 0 },
  modalText: { fontSize: '0.85rem', color: 'rgba(255,255,255,0.4)', lineHeight: 1.6, margin: 0 },
  btnConfirmDelete: { background: '#ff4444', color: '#fff', border: 'none', borderRadius: '10px', padding: '0.9rem', fontSize: '0.95rem', fontWeight: '700', cursor: 'pointer', width: '100%' },
  btnCancelDelete: { background: 'transparent', color: 'rgba(255,255,255,0.3)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '10px', padding: '0.85rem', fontSize: '0.9rem', cursor: 'pointer', width: '100%' },
}
