async function getActiveTabId() {
  const [tab] = await chrome.tabs.query({
    active: true,
    lastFocusedWindow: true,
  })

  return tab?.id
}

async function main() {
  let popup: chrome.runtime.Port | null = null

  const post = (message: any) => {
    if (popup) {
      popup.postMessage(message)
    }
  }

  chrome.runtime.onConnect.addListener((port) => {
    if (port.name === 'popup') {
      popup = port

      popup.onMessage.addListener(async (message) => {
        const tabId = await getActiveTabId()

        if (tabId !== undefined) {
          try {
            await chrome.tabs.sendMessage(tabId, message)
          } catch (err) {
            console.log(err)
          }
        }
      })

      popup.onDisconnect.addListener(() => {
        popup = null
      })
    }
  })

  chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
    if (sender.tab) {
      const { frameId } = sender

      const tabId = sender.tab.id

      if (tabId !== undefined) {
        switch (message.type) {
          case 'START':
            {
              const url = sender.tab.url

              if (url) {
                const { origin } = new URL(url)

                chrome.storage.local
                  .get(origin)
                  .then(({ [origin]: bundle }) => {
                    sendResponse({ tabId, frameId, bundle: bundle ?? {} })
                  })
              } else {
                return false
              }

              return true
            }

            break
          case 'SAVE':
            {
              const url = sender.tab.url

              const { bundle } = message.data

              if (url) {
                const { origin } = new URL(url)

                chrome.storage.local.set({
                  [origin]: bundle,
                })
              }

              return false
            }

            break
          case 'EXEC':
            if (!chrome.userScripts) {
              sendResponse({
                ok: false,
                error:
                  "chrome.userScripts unavailable (enable 'Allow User Scripts' in extension settings)",
              })

              return
            }

            const target: { tabId: number; frameIds?: number[] } = { tabId }

            if (sender.frameId !== undefined) {
              target.frameIds = [sender.frameId]
            }

            const { code } = message.data

            chrome.userScripts
              .execute({
                target,
                world: 'MAIN',
                js: [{ code }],
              })
              .then(([injection]) => {
                if (injection?.error) {
                  sendResponse({ ok: false, error: injection.error })
                } else {
                  const result =
                    (injection?.result && JSON.stringify(injection?.result)) ||
                    ''

                  sendResponse({ ok: true, result })
                }
              })
              .catch((err: any) => {
                sendResponse({
                  ok: false,
                  error: err?.message ?? String(err),
                })
              })

            return true

            break
          case 'MESSAGE':
            post(message.data)

            return false

            break
        }
      }

      return false
    }
  })

  chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
    if (message?.type !== 'EXEC_CODE') {
      return
    }

    const tabId = sender.tab?.id

    if (tabId === undefined) {
      sendResponse({ ok: false, error: 'No sender tab ID' })
      return
    }
  })
}

void main()
