import './App.css';
import axios from 'axios';
import React from 'react';

const urlApi = 'https://dsgithub.trendmicro.com/api/v3'

class App extends React.Component {
  constructor(props) {
    super(props);

    this.state = {

    };
  }

  render() {
    console.log('In render');
    this.fetchData();

    return (
      <div className="App">
        <header className="App-header">
          <p>
            Hello world
          </p>
        </header>
      </div>
    );
  }

  fetchData() {
    console.log('In fetchData');
    const config = {/*TODO*/};

    axios.get(`${urlApi}/issues`)
      .then((resp) => {
        console.log(resp);
      })
      .catch((err) => {
        console.log(err);
      });
  }
}

export default App;
