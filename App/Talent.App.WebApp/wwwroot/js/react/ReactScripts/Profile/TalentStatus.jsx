import React from 'react'
import { Form, Checkbox } from 'semantic-ui-react';
import { ChildSingleInput } from '../Form/SingleInput.jsx';

// The status whose availability date the talent fills in.
const AVAILABLE_LATER = 'later';

export default class TalentStatus extends React.Component {
    constructor(props) {
        super(props);

        this.handleChange = this.handleChange.bind(this);
        this.handleDateChange = this.handleDateChange.bind(this);
    }

    // Save a change to the job seeking status, keeping its other fields.
    saveJobStatus(changes) {
        const jobStatus = Object.assign({}, this.props.jobStatus, changes);
        this.props.saveProfileData({ jobSeekingStatus: jobStatus });
    }

    handleChange(event) {
        const status = event.target.value;
        // Only "available on a later date" has a date; don't keep a stale one for the other statuses.
        const availableDate = status === AVAILABLE_LATER ? this.props.jobStatus.availableDate || null : null;
        this.saveJobStatus({ status: status, availableDate: availableDate });
    }

    handleDateChange(event) {
        this.saveJobStatus({ status: AVAILABLE_LATER, availableDate: event.target.value || null });
    }

    renderAvailableDate() {
        // The server returns a full timestamp (e.g. 2026-12-31T00:00:00Z), but a date input only accepts yyyy-MM-dd.
        const availableDate = this.props.jobStatus.availableDate
            ? String(this.props.jobStatus.availableDate).substring(0, 10)
            : '';

        return (
            <div className='field'>
                <ChildSingleInput
                    label='Available from'
                    inputType='date'
                    name='availableDate'
                    value={availableDate}
                    controlFunc={this.handleDateChange}
                    errorMessage='Please choose the date you will be available from'
                    isError={availableDate === ''}
                />
            </div>
        );
    }

    render() {
        return (
            <div className='ui sixteen wide column'>
                <div className='field'>
                    <label>Current Status</label>
                </div>
                <div className='field'>
                    <div className='ui radio checkbox'>
                        <input
                            type='radio'
                            name='jobSeekingStatus'
                            value='active'
                            onChange={this.handleChange}
                            checked={this.props.jobStatus.status === 'active'}
                        />
                        <label htmlFor='active'>Actively looking for a job</label>
                    </div>
                </div>
                <div className='field'>
                    <div className='ui radio checkbox'>
                        <input
                            type='radio'
                            name='jobSeekingStatus'
                            value='inactive'
                            onChange={this.handleChange}
                            checked={this.props.jobStatus.status === 'inactive'}
                        />
                        <label htmlFor='inactive'>Not looking for a job at the moment</label>
                    </div>
                </div>
                <div className='field'>
                    <div className='ui radio checkbox'>
                        <input
                            type='radio'
                            name='jobSeekingStatus'
                            value='employed'
                            onChange={this.handleChange}
                            checked={this.props.jobStatus.status === 'employed'}
                        />
                        <label htmlFor='employed'>Currently employed but open to offers</label>
                    </div>
                </div>
                <div className='field'>
                    <div className='ui radio checkbox'>
                        <input
                            type='radio'
                            name='jobSeekingStatus'
                            value='later'
                            onChange={this.handleChange}
                            checked={this.props.jobStatus.status === 'later'}
                        />
                        <label htmlFor='later'>Will be available on later date</label>
                    </div>
                </div>
                {this.props.jobStatus.status === AVAILABLE_LATER && this.renderAvailableDate()}
            </div>
        );
    }
}