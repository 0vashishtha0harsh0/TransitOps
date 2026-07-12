import React from 'react'
import { Routes, Route } from 'react-router-dom'
import Dashboard from '../pages/Dashboard'
import VehicleRegistry from '../pages/VehicleRegistry'

export default function AppRoutes(){
  return (
    <Routes>
      <Route path='/dashboard' element={<Dashboard/>} />
      <Route path='/vehicles' element={<VehicleRegistry/>} />
    </Routes>
  )
}
