import { useCallback, useEffect, useRef, useState } from "react"

interface AsyncState<T> {
  data: T | undefined
  loading: boolean
  error: Error | undefined
  /** 加载超过 slowAfterMs 仍未返回：界面据此追加「加载较慢」提示。 */
  slow: boolean
}

/** 加载超时错误：页面据此把「超时」与「加载失败」分开措辞。 */
export class AsyncTimeoutError extends Error {
  constructor(timeoutMs: number) {
    super(`加载超时（超过 ${timeoutMs}ms 未返回）`)
    this.name = "AsyncTimeoutError"
  }
}

export interface UseAsyncOptions {
  /** 超过该毫秒数仍未返回 → slow=true（骨架屏保留，另行提示「加载较慢」）。不传则不区分快慢。 */
  slowAfterMs?: number
  /** 超过该毫秒数仍未返回 → 判定超时，转错误态（页面给重试）。不传则不超时。 */
  timeoutMs?: number
}

/**
 * 极简异步数据 hook：loading / error / reload 三态。
 * 仓内不引查询库（见 fe-feature references/data.md 策略分层）；
 * 引入 TanStack Query 前需先定 QueryClientProvider 的归属。
 *
 * slowAfterMs / timeoutMs 是**可选**的加载分级：不传时行为与从前完全一致
 * （只区分 loading / error），传了才额外给出「加载偏慢」与「超时」两档。
 */
export function useAsync<T>(
  load: () => Promise<T>,
  deps: readonly unknown[],
  options: UseAsyncOptions = {},
): AsyncState<T> & { reload: () => void } {
  const [state, setState] = useState<AsyncState<T>>({
    data: undefined,
    loading: true,
    error: undefined,
    slow: false,
  })
  const [nonce, setNonce] = useState(0)
  const loadRef = useRef(load)
  loadRef.current = load
  // options 不进 deps：重挂定时器会重置整轮加载，故按最新值取用（effect 内读 ref）。
  const optionsRef = useRef(options)
  optionsRef.current = options

  useEffect(() => {
    let alive = true
    // 超时后底层请求可能仍会返回：此时结果不再写回，避免「超时后又被数据覆盖」。
    let timedOut = false
    const { slowAfterMs, timeoutMs } = optionsRef.current
    setState((prev) => ({ ...prev, loading: true, error: undefined, slow: false }))

    const slowTimer =
      slowAfterMs === undefined
        ? undefined
        : setTimeout(() => {
            if (!alive) return
            setState((prev) => (prev.loading ? { ...prev, slow: true } : prev))
          }, slowAfterMs)

    const timeoutTimer =
      timeoutMs === undefined
        ? undefined
        : setTimeout(() => {
            if (!alive) return
            timedOut = true
            setState((prev) => ({
              ...prev,
              loading: false,
              error: new AsyncTimeoutError(timeoutMs),
              slow: false,
            }))
          }, timeoutMs)

    loadRef
      .current()
      .then((data) => {
        if (alive && !timedOut) {
          setState({ data, loading: false, error: undefined, slow: false })
        }
      })
      .catch((error: unknown) => {
        if (alive && !timedOut) {
          setState((prev) => ({
            ...prev,
            loading: false,
            error: error instanceof Error ? error : new Error(String(error)),
          }))
        }
      })
    return () => {
      alive = false
      if (slowTimer !== undefined) clearTimeout(slowTimer)
      if (timeoutTimer !== undefined) clearTimeout(timeoutTimer)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- deps 由调用方显式给出
  }, [nonce, ...deps])

  const reload = useCallback(() => {
    setNonce((n) => n + 1)
  }, [])

  return { ...state, reload }
}
