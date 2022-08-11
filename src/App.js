import './App.css';
import axios from 'axios';
import React from 'react';

const urlApi = 'https://dsgithub.trendmicro.com/api/v3';
const beanBoardProjectId = 83; // This was found using the /orgs/deep-security/projects API endpoint

class App extends React.Component {
  constructor(props) {
    super(props);

    this.state = {
      authToken: '',
      issues: []
    };

    this.passwordFieldChanged = this.passwordFieldChanged.bind(this);
    this.onFetchDataBtnPressed = this.onFetchDataBtnPressed.bind(this);
    this.fetchData = this.fetchData.bind(this);
    this.processData = this.processData.bind(this);
  }

  render() {
    console.log(this.state.issues.length)

    return (
      <div className="App">
        <header className="App-header">
          <label>Personal auth token:</label>
          <input type="password" id="token" name="token" onChange={this.passwordFieldChanged}></input>
          <button onClick={this.onFetchDataBtnPressed}>Fetch data</button>
        </header>
        {this.state.issues.length !== 0 ?
          <>
            <table>
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Title</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {this.state.issues.map(issue => {
                  return <tr>
                    <td>{issue.number}</td>
                    <td>{issue.title}</td>
                    <td>{issue.state}</td>
                  </tr>;
                })}
              </tbody>
            </table>
          </>
          : null
        }
      </div>
    );
  }

  passwordFieldChanged(e) {
    console.log(this);
    this.setState({authToken: e.target.value});
  }

  onFetchDataBtnPressed() {
    if (!this.state.authToken) {
      // TODO Maybe display something to say that the token field was empty?
      console.log('Button pressed no empty auth token')
      return;
    }

    this.fetchData();
  }

  fetchData() {
    const config = {
      headers: {
        'Content-Type': 'application/json',
        // This header based on this example: https://docs.github.com/en/rest/guides/getting-started-with-the-rest-api#repositories
        'Authorization': `token ${this.state.authToken}`,
      }
    };

    // TODO Loop to get all issues (the API only gives back 30 issues per request)
    axios.get(`${urlApi}/issues?state=all&sort=updated&since=${App.weekAgoUTCTimestamp()}`, config)
      .then((resp) => {
        console.log(resp.data);
        this.processData(resp.data);
        this.setState({haveData: true});
      })
      .catch((err) => {
        console.log(err);
      });

    axios.get(`${urlApi}/projects/${beanBoardProjectId}/columns`, config)
    .then((resp) => {
      console.log(resp);
      // TODO Do something with resp.data
    })
    .catch((err) => {
      console.log(err);
    });
  }

  processData(issues) {
    // issues.filter(issue => App.isIssue(issue))
    //   .forEach(issue => {
    //     console.log(`${issue.updated_at} ${issue.title} ${issue.state} ${issue.pull_request}`);
    //   });

    const openIssues = [];
    const inProgressIssues = [];
    const closedIssues = [];

    this.setState({issues: issues.filter(issue => App.isIssue(issue))});
  }

  static isIssue(issue) {
    // From the docs:
    // GitHub's REST API v3 considers every pull request an issue, but
    // not every issue is a pull request. For this reason, "Issues"
    // endpoints may return both issues and pull requests in the response.
    // You can identify pull requests by the pull_request key.
    return !issue.pull_request;
  }

  static weekAgoUTCTimestamp() {
    const d = new Date();
    d.setDate(d.getDate() - 7);
    return d.toISOString();
  }
}

export default App;
