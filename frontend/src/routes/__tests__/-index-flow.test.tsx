// @vitest-environment jsdom
import { render, screen } from '@testing-library/react'
import { describe, it, expect, vi } from 'vitest'
import { RouterProvider } from '@tanstack/react-router'
import { getRouter } from '#/router'

describe('home workflow page', () => {
  it('shows workflow steps', async () => {
    vi.stubGlobal('fetch', vi.fn())
    const router = getRouter()
    await router.navigate({ to: '/' })
    render(<RouterProvider router={router} />)
    expect(screen.getByText(/Complete Booking Workflow/i)).toBeTruthy()
    expect(screen.getByText(/Admin manage movies/i)).toBeTruthy()
  })
})
