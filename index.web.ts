// Skia draws through WebAssembly on the web, which has to be there before the app is loaded.
import { LoadSkiaWeb } from '@shopify/react-native-skia/lib/module/web';
import { registerRootComponent } from 'expo';

LoadSkiaWeb({ locateFile: () => new URL('canvaskit.wasm', document.baseURI).href }).then(() => registerRootComponent(require('./App').default));
