import { Component, type ErrorInfo, type ReactNode } from 'react';
import { Button } from '@/components/ui/button';

/** Keep a failed page import/render from leaving the entire app blank. */
export default class PageErrorBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('Halaman gagal dimuat:', error, info.componentStack);
  }

  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <div className="min-h-screen bg-gradient-natural flex items-center justify-center p-6">
        <div role="alert" className="max-w-md text-center space-y-4">
          <h1 className="text-xl font-semibold">Halaman belum berhasil dimuat</h1>
          <p className="text-muted-foreground">Periksa koneksi internet, lalu muat ulang untuk membuka versi terbaru aplikasi. Data yang tersimpan tidak dihapus.</p>
          <Button onClick={() => window.location.reload()}>Muat Ulang Halaman</Button>
        </div>
      </div>
    );
  }
}