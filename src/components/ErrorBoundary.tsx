import { Component } from 'react'
import type { ErrorInfo, ReactNode } from 'react'

interface ErrorBoundaryProps {
  children: ReactNode
  // When this changes (for example the page URL), the error is cleared
  resetKey: string
}

interface ErrorBoundaryState {
  error: Error | null
}

export default class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { error: null }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { error }
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('This page crashed:', error, info.componentStack)
  }

  componentDidUpdate(previous: ErrorBoundaryProps) {
    if (previous.resetKey !== this.props.resetKey && this.state.error) {
      this.setState({ error: null })
    }
  }

  render() {
    if (this.state.error) {
      return (
        <section className="mx-auto max-w-2xl px-4 py-16 text-center">
          <h1 className="text-2xl font-bold text-slate-900">Something went wrong on this page</h1>
          <p className="mt-3 text-slate-600">
            Please refresh the page or go back to the home page.
          </p>
          <a
            href="/"
            className="mt-6 inline-block rounded-xl bg-brand-600 px-5 py-2 font-semibold text-white hover:bg-brand-700"
          >
            Go to home page
          </a>
        </section>
      )
    }

    return this.props.children
  }
}