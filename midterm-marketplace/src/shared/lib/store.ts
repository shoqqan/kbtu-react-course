import { useDispatch, useSelector } from 'react-redux'
// A type-only import from the app layer: FSD allows it, nothing from app ends up in the bundle here.
import type { AppDispatch, RootState } from '@app/store'

/** Typed versions of the react-redux hooks: use these instead of the plain ones. */
export const useAppDispatch = useDispatch.withTypes<AppDispatch>()
export const useAppSelector = useSelector.withTypes<RootState>()
