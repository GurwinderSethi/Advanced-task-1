/* Skill section */
import React from 'react';
import Cookies from 'js-cookie';
import { SingleInput } from '../Form/SingleInput.jsx';
import { Select } from '../Form/Select.jsx';
import { ItemSlide } from '../Form/ItemSlide.jsx';
import PropTypes from 'prop-types';
import { Popup } from 'semantic-ui-react';

// Potential skill proficiency levels.
const skillLevels = [
    { value: 'Beginner', title: 'Beginner' },
    { value: 'Intermediate', title: 'Intermediate' },
    { value: 'Expert', title: 'Expert' }
];

// Technical skills (e.g. C#, React) vs professional competencies (e.g. communication, leadership).
const skillCategories = [
    { value: 'Technical', title: 'Technical' },
    { value: 'Professional', title: 'Professional' }
];

export default class Skill extends React.Component {
    constructor(props) {
        super(props);

        this.state = {
            showAddSection: false,
            showAddForm: false,
            newSkill: {
                name: '',
                category: 'Technical',
                level: ''
            }
        };

        this.openAdd = this.openAdd.bind(this);
        this.closeAdd = this.closeAdd.bind(this);
        this.hideAdd = this.hideAdd.bind(this);
        this.handleChange = this.handleChange.bind(this);
        this.editSkill = this.editSkill.bind(this);
        this.deleteSkill = this.deleteSkill.bind(this);
        this.saveSkill = this.saveSkill.bind(this);
    }

    openAdd() {
        this.setState({
            showAddSection: true,
            showAddForm: true
        });
    }

    closeAdd() {
        // Also reset newSkill to defaults so it's ready for future adds.
        this.setState({
            showAddForm: false,
            newSkill: {
                name: '',
                category: 'Technical',
                level: ''
            }
        });
    }

    hideAdd() {
        this.setState({
            showAddSection: false
        });
    }

    handleChange(event) {
        const skill = Object.assign({}, this.state.newSkill);
        skill[event.target.name] = event.target.value;

        this.setState({ newSkill: skill });
    }

    // True if another skill (not the one with excludeId) already has this name, ignoring case and spaces.
    isDuplicateName(name, excludeId) {
        const normalised = (name || '').trim().toLowerCase();
        return this.props.skillData.some(value =>
            !(excludeId && value.id === excludeId) && (value.name || '').trim().toLowerCase() === normalised
        );
    }

    showDuplicateError(name) {
        TalentUtil.notification.show(`${name.trim()} is already in your skills`, "error", null, null);
    }

    editSkill(skill) {
        if (this.isDuplicateName(skill.name, skill.id)) {
            this.showDuplicateError(skill.name);
            return false;
        }

        const editedskill = this.props.skillData.map(value => {
            if (value.id === skill.id) {
                return skill;
            } else {
                return value;
            }
        });

        const profileData = {
            skills: editedskill
        };

        this.props.updateProfileData(profileData);
        return true;
    }

    deleteSkill(skill) {
        const editedskill = this.props.skillData.filter(value => {
            return value.id !== skill.id;
        });

        const profileData = {
            skills: editedskill
        };

        this.props.updateProfileData(profileData);
    }

    saveSkill() {
        // Keep the form open so the user can change the name.
        if (this.isDuplicateName(this.state.newSkill.name, null)) {
            this.showDuplicateError(this.state.newSkill.name);
            return;
        }

        const profileData = {
            skills: [...this.props.skillData, this.state.newSkill]
        };

        this.props.updateProfileData(profileData, true);
        this.closeAdd();
    }

    render() {
        return (
            <React.Fragment>
                {this.state.showAddSection && (
                    <ItemSlide isOpen={this.state.showAddForm} slideIn duration={'500ms'} onClose={this.hideAdd} >
                        <div className='ui row-padded'>
                            <SkillAddForm
                                name={this.state.newSkill.name}
                                category={this.state.newSkill.category}
                                level={this.state.newSkill.level}
                                controlFunc={this.handleChange}
                                save={this.saveSkill}
                                cancel={this.closeAdd}
                            />
                        </div>
                    </ItemSlide>
                )}
                <div className='ui sixteen wide column'>
                    <table className='ui fixed table'>
                        <thead>
                            <tr>
                                <th>
                                    Skill
                                </th>
                                <th>
                                    Category
                                </th>
                                <th>
                                    Level
                                </th>
                                <th>
                                    <button type='button' className='ui right floated button' onClick={this.openAdd}>
                                        <i className='icon add' /> Add New
                                </button>
                                </th>
                            </tr>
                        </thead>
                        <tbody>
                            {this.props.skillData.map(skill =>
                                <SkillItem
                                    key={skill.id}
                                    skillData={skill}
                                    updateSkill={this.editSkill}
                                    deleteSkill={this.deleteSkill}
                                />
                            )}
                        </tbody>
                    </table>
                </div>
            </React.Fragment>
        );

    }
}

class SkillItem extends React.Component {
    constructor(props) {
        super(props);

        this.state = {
            showEditForm: false,
            name: '',
            category: '',
            level: ''
        }

        this.openEdit = this.openEdit.bind(this);
        this.closeEdit = this.closeEdit.bind(this);
        this.handleChange = this.handleChange.bind(this);
        this.saveEdit = this.saveEdit.bind(this);
        this.deleteSkill = this.deleteSkill.bind(this);
    }

    openEdit() {
        this.setState({
            showEditForm: true,
            name: this.props.skillData.name,
            category: this.props.skillData.category || '',
            level: this.props.skillData.level
        });
    }

    closeEdit() {
        this.setState({
            showEditForm: false
        });
    }

    handleChange(event) {
        this.setState({ [event.target.name]: event.target.value });
    }

    saveEdit() {
        const skill = {
            id: this.props.skillData.id,
            name: this.state.name,
            category: this.state.category,
            level: this.state.level
        };

        // Only close the form if the parent accepted the change (it rejects duplicate names).
        if (this.props.updateSkill(skill)) {
            this.closeEdit();
        }
    }

    deleteSkill() {
        let skill = Object.assign({}, this.props.skillData);

        this.props.deleteSkill(skill);

        this.closeEdit();
    }

    render() {
        return this.state.showEditForm ? this.renderEdit() : this.renderDisplay();
    }

    renderEdit() {
        return (
            <tr>
                <td colSpan='4'>
                    <SkillEditForm
                        name={this.state.name}
                        category={this.state.category}
                        level={this.state.level}
                        controlFunc={this.handleChange}
                        save={this.saveEdit}
                        cancel={this.closeEdit}
                    />
                </td>
            </tr>
        );
    }

    renderDisplay() {
        return (
            <tr>
                <td>{this.props.skillData.name}</td>
                <td>{this.props.skillData.category || '-'}</td>
                <td>{this.props.skillData.level}</td>
                <td className='right aligned'>
                    <i className='icon write' onClick={this.openEdit} />
                    <Popup
                        trigger={<i className='icon delete' />}
                        content={<button type='button' className='ui negative button' onClick={this.deleteSkill}>Delete</button>}
                        on='click'
                        position='top center'
                    />
                </td>
            </tr>
        );
    }
}

SkillItem.propTypes = {
    skillData: PropTypes.shape({
        id: PropTypes.string,
        name: PropTypes.string,
        category: PropTypes.string,
        level: PropTypes.string
    }).isRequired,
    updateSkill: PropTypes.func.isRequired
};

function SkillAddForm(props) {
    return (
        <div className='ui grid'>
            <div className='ui four wide column'>
                <SingleInput
                    inputType='text'
                    placeholder='Add Skill'
                    name='name'
                    content={props.name}
                    controlFunc={props.controlFunc}
                    errorMessage='Please enter a valid skill'
                    isError={false}
                />
            </div>
            <div className='ui four wide column'>
                <Select
                    name='category'
                    placeholder='Category'
                    selectedOption={props.category}
                    controlFunc={props.controlFunc}
                    options={skillCategories}
                />
            </div>
            <div className='ui four wide column'>
                <Select
                    name='level'
                    placeholder='Skill Level'
                    selectedOption={props.level}
                    controlFunc={props.controlFunc}
                    options={skillLevels}
                />
            </div>
            <div className='ui four wide column'>
                <button type='button' className='ui teal button' onClick={props.save}>
                    Add
                </button>
                <button type='button' className='ui button' onClick={props.cancel}>
                    Cancel
                </button>
            </div>
        </div>
    );
}

function SkillEditForm(props) {
    return (
        <div className='ui grid'>
            <div className='ui four wide column'>
                <SingleInput
                    inputType='text'
                    placeholder='Add Skill'
                    name='name'
                    content={props.name}
                    controlFunc={props.controlFunc}
                    errorMessage='Please enter a valid skill'
                    isError={false}
                />
            </div>
            <div className='ui four wide column'>
                <Select
                    name='category'
                    placeholder='Category'
                    selectedOption={props.category}
                    controlFunc={props.controlFunc}
                    options={skillCategories}
                />
            </div>
            <div className='ui four wide column'>
                <Select
                    name='level'
                    placeholder='Skill Level'
                    selectedOption={props.level}
                    controlFunc={props.controlFunc}
                    options={skillLevels}
                />
            </div>
            <div className='ui four wide column'>
                <button type='button' className='ui primary basic button' onClick={props.save}>Update</button>
                <button type='button' className='ui negative basic button' onClick={props.cancel}>Cancel</button>
            </div>
        </div>
    );
}