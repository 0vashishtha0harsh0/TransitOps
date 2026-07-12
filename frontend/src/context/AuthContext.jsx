import React, { createContext, useState } from 'react'

export const AuthContext = createContext();

export function AuthProvider({ children }){
  const [auth, setAuth] = useState({ token: null, role: null })
  return (
    <AuthContext.Provider value={{ auth, setAuth }}>
      {children}
    </AuthContext.Provider>
  )
}
