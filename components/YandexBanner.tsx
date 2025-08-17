import React, { useRef } from 'react';
import { View, StyleSheet, Platform } from 'react-native';
import { WebView } from 'react-native-webview';

interface YandexBannerProps {
  blockId: string;
  width?: number;
  height?: number;
  onAdLoaded?: () => void;
  onAdError?: (error: string) => void;
  testID?: string;
}

export const YandexBanner: React.FC<YandexBannerProps> = ({
  blockId,
  width = 320,
  height = 50,
  onAdLoaded,
  onAdError,
  testID,
}) => {
  const webViewRef = useRef<WebView>(null);

  if (Platform.OS === 'web') {
    return null;
  }

  const html = `
    <!DOCTYPE html>
    <html>
      <head>
        <meta charset="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0" />
        <style>
          html, body { margin:0; padding:0; background: transparent; }
          #container { width: ${width}px; height: ${height}px; overflow: hidden; }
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
        <div id="container"></div>
      </body>
    </html>
  `;

  return (
    <View style={[styles.container, { width, height }]} testID={testID ?? 'yandex-banner'}>
      <WebView
        ref={webViewRef}
        originWhitelist={["*"]}
        source={{ html }}
        style={{ width, height, backgroundColor: 'transparent' }}
        onMessage={(e) => {
          try {
            const data = JSON.parse(e.nativeEvent.data ?? '{}');
            if (data.type === 'loaded') onAdLoaded?.();
            if (data.type === 'error') onAdError?.(data.error ?? 'Unknown error');
          } catch (err) {
            onAdError?.('Parsing error');
          }
        }}
        javaScriptEnabled
        domStorageEnabled
        onError={() => onAdError?.('WebView error')}
        onHttpError={() => onAdError?.('HTTP error')}
        automaticallyAdjustContentInsets={false}
        scrollEnabled={false}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: 'transparent',
    overflow: 'hidden',
  },
});
