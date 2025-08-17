import React from 'react';
import { Modal, Platform, StyleSheet, View, TouchableOpacity, Text } from 'react-native';
import { WebView } from 'react-native-webview';

interface YandexInterstitialProps {
  blockId: string;
  visible: boolean;
  onClose: () => void;
  onError?: (error: string) => void;
}

export const YandexInterstitial: React.FC<YandexInterstitialProps> = ({ blockId, visible, onClose, onError }) => {
  if (Platform.OS === 'web') return null;

  const html = `
    <!DOCTYPE html>
    <html>
      <head>
        <meta charset="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0" />
        <style>
          html, body { margin:0; padding:0; background:#000; height:100%; }
          #wrap { position:fixed; inset:0; display:flex; align-items:center; justify-content:center; }
          #container { width: 100vw; height: 100vh; }
          #close { position: fixed; top: 12px; right: 12px; z-index: 10; }
        </style>
        <script>
          (function(){
            var s = document.createElement('script');
            s.async = true;
            s.src = 'https://yandex.ru/ads/system/context.js';
            s.onload = function(){
              try {
                if (window.Ya && window.Ya.Context && window.Ya.Context.AdvManager) {
                  window.Ya.Context.AdvManager.render({
                    blockId: '${blockId}',
                    renderTo: 'container',
                    onRender: function(){
                      window.ReactNativeWebView && window.ReactNativeWebView.postMessage(JSON.stringify({ type: 'loaded' }));
                    }
                  });
                } else {
                  throw new Error('Yandex AdvManager not available');
                }
              } catch(e) {
                window.ReactNativeWebView && window.ReactNativeWebView.postMessage(JSON.stringify({ type: 'error', error: e.message }));
              }
            };
            s.onerror = function(){
              window.ReactNativeWebView && window.ReactNativeWebView.postMessage(JSON.stringify({ type: 'error', error: 'Failed to load Yandex script' }));
            };
            document.head.appendChild(s);
          })();
        </script>
      </head>
      <body>
        <div id="wrap"><div id="container"></div></div>
      </body>
    </html>
  `;

  return (
    <Modal visible={visible} animationType="fade" onRequestClose={onClose} presentationStyle="fullScreen">
      <View style={styles.container}>
        <WebView
          source={{ html }}
          style={styles.web}
          originWhitelist={["*"]}
          javaScriptEnabled
          domStorageEnabled
          onMessage={(e) => {
            try {
              const data = JSON.parse(e.nativeEvent.data ?? '{}');
              if (data.type === 'error') onError?.(data.error ?? 'Unknown error');
            } catch {}
          }}
          onError={() => onError?.('WebView error')}
          onHttpError={() => onError?.('HTTP error')}
          mediaPlaybackRequiresUserAction={false}
          allowsInlineMediaPlayback
        />
        <TouchableOpacity accessibilityRole="button" testID="interstitial-close" onPress={onClose} style={styles.closeBtn}>
          <Text style={styles.closeText}>✕</Text>
        </TouchableOpacity>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#000' },
  web: { flex: 1, backgroundColor: '#000' },
  closeBtn: { position: 'absolute', top: 12, right: 12, padding: 8, backgroundColor: 'rgba(0,0,0,0.5)', borderRadius: 16 },
  closeText: { color: '#fff', fontSize: 16, fontWeight: '700' },
});
