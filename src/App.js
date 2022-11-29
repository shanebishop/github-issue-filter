import './App.css';
import axios from 'axios';
import React from 'react';
import MarkdownView from 'react-showdown';

const urlApi = 'https://dsgithub.trendmicro.com/api/v3';
//const beanBoardProjectId = 83; // This was found using the /orgs/deep-security/projects API endpoint

class App extends React.Component {
  constructor(props) {
    super(props);

    this.state = {
      authToken: '',
      issues: [],
      fetching: false,
      fetchError: false,
      fetchSuccess: false,
      selected: -1,
    };

    this.passwordFieldChanged = this.passwordFieldChanged.bind(this);
    this.onFetchDataBtnPressed = this.onFetchDataBtnPressed.bind(this);
    this.fetchData = this.fetchData.bind(this);
    this.processData = this.processData.bind(this);
    this.onRowClick = this.onRowClick.bind(this);
    this.onPasswordFieldKeyPress = this.onPasswordFieldKeyPress.bind(this);
  }

  render() {
    var dataDisplay = <p>Enter auth token and click button to fetch data.</p>;

    if (this.state.issues.length !== 0) {
      dataDisplay = (
        <table>
          <thead>
            <tr>
              <th>ID</th>
              <th>Title</th>
              <th>Status</th>
              <th>Last Updated</th>
            </tr>
          </thead>
          <tbody>
            {this.state.issues.map((issue, index) => {
              const style = {cursor: 'pointer'};
              // We must use Number.valueOf() to convert this.state.selected to same type as the index
              if (index === Number(this.state.selected).valueOf()) {
                style.backgroundColor = 'orange';
              }

              const updated = new Date(issue.updated_at);
              const displayOpts = {year: 'numeric', month: 'long', day: 'numeric', hour: 'numeric', minute: 'numeric', timeZoneName: 'short'};
              const dateDisplay = updated.toLocaleDateString('en-US', displayOpts);

              return (
                <tr
                  key={index}
                  onClick={this.onRowClick.bind(this, [index])}
                  style={style}
                  className="issue-row"
                >
                  <td>{issue.repository.full_name} #{issue.number}</td>
                  <td>{issue.title}</td>
                  <td>{issue.state}</td>
                  <td>{dateDisplay}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      );
    } else if (this.state.fetching) {
      dataDisplay = <p>Please wait while data is fetched.</p>;
    } else if (this.state.errorFetching) {
      dataDisplay = <p>Failed to fetch data. Perhaps you entered the auth token incorrectly?</p>;
    } else if (this.state.fetchSuccess && this.state.issues.length === 0) {
      dataDisplay = <p>No issues updated in the last week.</p>;
    }

    const selectedIssue = this.state.selected === null ? null : this.state.issues[this.state.selected];

    var labelsString = '';
    if (selectedIssue) {
      labelsString = `Labels: ${selectedIssue.labels.length !== 0 ? selectedIssue.labels.map(l => l.name).join(', ') : 'No labels assigned'}`;
    }

    var issueDisplay = null;
    if (this.state.issues.length !== 0) {
      if (selectedIssue) {
        issueDisplay = (
          <>
            <h1>{selectedIssue.title}</h1>
            <a
              style={{ margin: '10px' }}
              href={selectedIssue.html_url} target="_blank"
              rel="noopener noreferrer"
            >
              View issue on GitHub
            </a>
            <p>{labelsString}</p>
            <MarkdownView
              markdown={selectedIssue.body}
              options={{
                tables: true, emoji: true, strikethrough: true, tasklists: true, ghCodeBlocks: true, simplifiedAutoLink: true,
                ghMentions: true, ghMentionsLink: 'https://dsgithub.trendmicro.com/{u}'
              }}
            />
          </>
        );
      } else {
        issueDisplay = <p>Select an issue to view details.</p>;
      }
    }

    return (
      <div className="App">
        <label>Personal auth token:</label>
        <input type="password" id="token" name="token" onChange={this.passwordFieldChanged} onKeyPress={this.onPasswordFieldKeyPress} />
        <button onClick={this.onFetchDataBtnPressed}>Fetch data</button>
        {dataDisplay}
        {issueDisplay}
      </div>
    );
  }

  onPasswordFieldKeyPress(e) {
    if (e.key === 'Enter') {
      this.fetchData();
    }
  }

  onRowClick(index) {
    this.setState({selected: index});
  }

  passwordFieldChanged(e) {
    this.setState({authToken: e.target.value});
  }

  onFetchDataBtnPressed() {
    this.fetchData();
  }

  fetchData() {
    this.setState({fetching: true, errorFetching: false, fetchSuccess: false, issues: [], selected: -1});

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
      })
      .catch((err) => {
        console.log(err);
        this.setState({fetching: false, errorFetching: true, fetchSuccess: false, issues: [], selected: -1});
      });

    /*
    axios.get(`${urlApi}/projects/${beanBoardProjectId}/columns`, config)
      .then((resp) => {
        console.log(resp);
        // TODO Do something with resp.data
      })
      .catch((err) => {
        console.log(err);
      });
    */
  }

  processData(issues) {
    /*const openIssues = [];
    const inProgressIssues = [];
    const closedIssues = [];*/

    this.setState({issues: issues.filter(issue => App.isIssue(issue)), fetchSuccess: true, fetching: false, errorFetching: false});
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
