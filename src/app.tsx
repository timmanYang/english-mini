import { Component, type ReactNode } from 'react'
import './app.css'

class App extends Component<{ children?: ReactNode }> {
  render() {
    return this.props.children
  }
}

export default App
